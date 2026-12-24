import {
  BalanceBreakdownEntry,
  BalanceBreakdownResult,
  BalanceBreakdownTransactionType,
  fromCents,
  toCents,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose from 'mongoose';

import { ApiError } from '../errors/ApiError';
import Account, { IAccount } from '../models/Account';
import * as accountRepository from '../repositories/accountRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import { GetBalanceForecastQuery } from '../schemas/accountSchemas';
import { ITransactionPopulated } from '../types/Transaction';
import { getEffectiveBalanceDate, signedDeltaForAccount } from '../utils/transaction';
import {
  balanceNow,
  isRefreshedToday,
  markBalancesStale,
  refreshOncePerDay,
} from './balance/dailyRefresh';
import { findScheduledTransactions } from './balance/findScheduledTransactions';
import {
  balanceSinceCheckpoint,
  forecastBalance,
  isWithinWindow,
  toBalanceDeltas,
  toBudgetMonth,
} from './balance/ledger';

dayjs.extend(utc);

const buildBreakdownEntry = (
  tx: ITransactionPopulated,
  accountId: string,
  checkpointDate: Date,
  now: Date
): BalanceBreakdownEntry => {
  const effectiveDate = getEffectiveBalanceDate(tx);
  const pm = tx.paymentMethod;
  const type = tx.type as BalanceBreakdownTransactionType;

  const base: Omit<BalanceBreakdownEntry, 'included' | 'contributesToSum' | 'reason'> = {
    _id: String(tx._id),
    name: tx.name ?? '',
    date: tx.date ? new Date(tx.date).toISOString() : new Date(0).toISOString(),
    amount: tx.amount,
    type,
    paymentMethodType: pm?.type ?? null,
    billingDay: pm?.billingDay ?? null,
    effectiveBalanceDate: effectiveDate.toISOString(),
  };

  if (tx.isAwaitingApproval) {
    return { ...base, included: false, contributesToSum: 0, reason: 'bill awaiting approval' };
  }

  const isCounted = isWithinWindow(effectiveDate, { after: checkpointDate, upTo: now });

  if (!isCounted && effectiveDate <= checkpointDate) {
    return {
      ...base,
      included: false,
      contributesToSum: 0,
      reason: 'effectiveBalanceDate <= checkpointDate',
    };
  }

  if (!isCounted) {
    return {
      ...base,
      included: false,
      contributesToSum: 0,
      reason: 'effectiveBalanceDate > now (future)',
    };
  }

  if (type === 'Income') {
    return {
      ...base,
      included: true,
      contributesToSum: signedDeltaForAccount(tx, accountId),
      reason: 'Income → +amount',
    };
  }

  if (type === 'Expense') {
    return {
      ...base,
      included: true,
      contributesToSum: signedDeltaForAccount(tx, accountId),
      reason: 'Expense → -amount',
    };
  }

  const fromIsThis = tx.fromAccount?._id.toString() === accountId;
  const toIsThis = tx.toAccount?._id.toString() === accountId;

  if (!fromIsThis && !toIsThis) {
    return {
      ...base,
      included: false,
      contributesToSum: 0,
      reason: 'Transfer leg does not reference this account',
    };
  }

  const reasonParts: string[] = [];

  if (fromIsThis) reasonParts.push('fromAccount matches → -amount');
  if (toIsThis) reasonParts.push('toAccount matches → +amount');

  return {
    ...base,
    included: true,
    contributesToSum: signedDeltaForAccount(tx, accountId),
    reason: `Transfer: ${reasonParts.join(' & ')}`,
  };
};

const checkpointDateOf = (account: IAccount) => account.checkpointDate ?? new Date(0);

// Card purchases leave the account on a later billing day, so older ones can still count.
const firstRelevantDate = (checkpointDate: Date) =>
  dayjs.utc(checkpointDate).subtract(1, 'month').startOf('month').toDate();

const settledBalance = (account: IAccount, transactions: ITransactionPopulated[], now: Date) =>
  balanceSinceCheckpoint(
    account.checkpointBalance,
    toBalanceDeltas(transactions, account._id.toString()),
    { after: checkpointDateOf(account), upTo: now }
  );

export const computeAccountBalance = async (
  workspaceId: string,
  accountId: string,
  now = balanceNow()
): Promise<BalanceBreakdownResult> => {
  const account = await Account.findOne({
    _id: accountId,
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
  });

  if (!account) {
    throw ApiError.notFound('Account not found');
  }

  const checkpointDate = checkpointDateOf(account);

  const rawTransactions = await transactionRepository.findMany(workspaceId, {
    accountId,
    from: firstRelevantDate(checkpointDate),
  });

  let totalSkippedPreCheckpoint = 0;
  let totalSkippedFuture = 0;
  const breakdown: BalanceBreakdownEntry[] = [];

  for (const tx of rawTransactions) {
    const entry = buildBreakdownEntry(tx, accountId, checkpointDate, now);
    breakdown.push(entry);

    if (entry.reason.startsWith('effectiveBalanceDate <= checkpointDate')) {
      totalSkippedPreCheckpoint++;
    } else if (entry.reason.startsWith('effectiveBalanceDate > now')) {
      totalSkippedFuture++;
    }
  }

  const finalBalance = settledBalance(account, rawTransactions, now);

  return {
    accountId,
    accountName: account.name,
    checkpointBalance: account.checkpointBalance,
    checkpointDate: checkpointDate.toISOString(),
    now: now.toISOString(),
    totalIncluded: finalBalance - account.checkpointBalance,
    totalSkippedPreCheckpoint,
    totalSkippedFuture,
    finalBalance,
    breakdown,
  };
};

export const getBalanceForecast = async (
  workspaceId: string,
  accountId: string,
  { year, month }: GetBalanceForecastQuery
) => {
  if (!mongoose.Types.ObjectId.isValid(accountId)) {
    throw ApiError.badRequest('Invalid account ID');
  }

  const { finalBalance, now, checkpointDate } = await computeAccountBalance(
    workspaceId,
    accountId
  );
  const targetMonth = dayjs.utc(new Date(Date.UTC(year, month, 1)));
  // Card purchases from last month are still unpaid, and rows dated next month can belong to
  // the target month (card cycle or "belongs to previous month").
  const transactions = await findScheduledTransactions(workspaceId, {
    accountId,
    from: dayjs.utc(now).subtract(1, 'month').startOf('month').toDate(),
    to: targetMonth.add(1, 'month').endOf('month').toDate(),
  });
  const forecast = forecastBalance(
    toBalanceDeltas(transactions, accountId),
    {
      currentBalance: finalBalance,
      now: new Date(now),
      checkpointDate: new Date(checkpointDate),
    },
    toBudgetMonth({ year, month })
  );

  return {
    currentBalance: fromCents(forecast.currentBalance),
    expectedIncome: fromCents(forecast.expectedIncome),
    expectedExpenses: fromCents(forecast.expectedExpenses),
    projectedBalance: fromCents(forecast.projectedBalance),
  };
};

export const syncAccountBalance = async (workspaceId: string, accountId: string) => {
  const result = await computeAccountBalance(workspaceId, accountId);

  const account = await Account.findOne({
    _id: accountId,
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
  });

  if (!account) {
    throw ApiError.notFound('Account not found');
  }

  account.balance = result.finalBalance;
  await account.save();

  return { balance: account.balance, syncedAt: new Date(result.now) };
};

export const setBalanceCheckpoint = async (
  workspaceId: string,
  accountId: string,
  balance: number,
  checkpointDate = new Date()
) => {
  const account = await Account.findOne({
    _id: accountId,
    workspaceId: new mongoose.Types.ObjectId(workspaceId),
  });

  if (!account) {
    throw ApiError.notFound('Account not found');
  }

  account.checkpointBalance = toCents(balance);
  account.checkpointDate = checkpointDate;

  await account.save();

  return syncAccountBalance(workspaceId, accountId);
};

// The balance day runs ahead of the clock, so the amount is taken at the checkpoint itself:
// otherwise a transaction between the two would be in the amount and then be added again.
export const moveCheckpointToNow = async (workspaceId: string, accountId: string) => {
  const checkpointDate = new Date();
  const { finalBalance } = await computeAccountBalance(workspaceId, accountId, checkpointDate);

  return setBalanceCheckpoint(workspaceId, accountId, fromCents(finalBalance), checkpointDate);
};

export const syncBalancesFor = async (
  workspaceId: string,
  accountIds: (string | undefined)[]
) => {
  const unique = [...new Set(accountIds.filter(Boolean))] as string[];

  const results = await Promise.allSettled(unique.map(id => syncAccountBalance(workspaceId, id)));

  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(`Balance sync failed for account ${unique[index]}:`, result.reason);
    }
  });
};

export const findAccountsWithFreshBalances = async (workspaceId: string) => {
  await refreshBalances(workspaceId);

  return accountRepository.findMany(workspaceId);
};

// For read-only callers: the same balances, but a recalculation is not saved.
export const findAccountsWithoutSaving = async (workspaceId: string): Promise<IAccount[]> => {
  if (isRefreshedToday(workspaceId)) {
    return accountRepository.findMany(workspaceId);
  }

  const accounts = await accountRepository.findMany(workspaceId);
  const balances = await calculateBalances(workspaceId, accounts);

  return accounts.map((account, index) => ({ ...account, balance: balances[index] }));
};

export const syncAllAccountsForWorkspace = async (workspaceId: string) => {
  markBalancesStale(workspaceId);
  await refreshBalances(workspaceId);
};

// The stored balance changes without a write when a scheduled transaction or a card's billing day
// arrives, so the first read of each day recalculates it. A failure must not block opening the
// app: the stored balance is served and the next read tries again.
export const refreshBalances = async (workspaceId: string) => {
  try {
    await refreshOncePerDay(workspaceId, () => recalculateBalances(workspaceId));
  } catch (err) {
    markBalancesStale(workspaceId);
    console.error(`Balance refresh failed for workspace ${workspaceId}:`, err);
  }
};

const recalculateBalances = async (workspaceId: string) => {
  const accounts = await accountRepository.findMany(workspaceId);
  const balances = await calculateBalances(workspaceId, accounts);
  const changes = accounts
    .map(({ _id, balance }, index) => ({ accountId: _id, from: balance, to: balances[index] }))
    .filter(({ from, to }) => from !== to);

  const wereAllReplaced = await accountRepository.replaceBalances(workspaceId, changes);

  if (!wereAllReplaced) {
    markBalancesStale(workspaceId);
  }
};

const calculateBalances = async (workspaceId: string, accounts: IAccount[]) => {
  if (accounts.length === 0) {
    return [];
  }

  const earliestCheckpoint = Math.min(...accounts.map(a => checkpointDateOf(a).getTime()));
  const transactions = await transactionRepository.findForBalances(
    workspaceId,
    firstRelevantDate(new Date(earliestCheckpoint))
  );
  const now = balanceNow();

  return accounts.map(account => settledBalance(account, transactions, now));
};
