import {
  fromCents,
  ReconcileAddResult,
  ReconcileComparison,
  ReconcileExtraRow,
  ReconcileParsedFile,
  ReconcileStatus,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose, { Types } from 'mongoose';

import { ApiError } from '../../errors/ApiError';
import * as accountRepository from '../../repositories/accountRepository';
import * as paymentMethodRepository from '../../repositories/paymentMethodRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import { AddReconciledRowsDTO, CompareStatementsDTO } from '../../schemas/reconcileSchemas';
import { ITransactionPopulated } from '../../types/Transaction';
import { parseFile } from '../../utils/fileParser';
import { getCardChargeDate } from '../../utils/transaction';
import { findScheduledTransactions } from '../balance/findScheduledTransactions';
import { computeAccountBalance, syncAccountBalance } from '../balanceService';
import { buildFileTransaction } from '../fileTransaction';
import { invalidateQuickChipsCache } from '../transactions/quickChipsService';
import { assertRefsBelongToWorkspace } from '../workspaceRefsService';
import { findMissingRows, isCoverageIncomplete, ReconcileCard } from './compareRows';
import { markInstallments } from './installments';
import { MatchCandidate } from './matchRows';

dayjs.extend(utc);

const CANDIDATE_MARGIN_DAYS = 45;

const getAccountOrThrow = async (workspaceId: string, accountId: string) => {
  if (!mongoose.Types.ObjectId.isValid(accountId)) {
    throw ApiError.badRequest('Invalid account ID');
  }

  const account = await accountRepository.findById(accountId, workspaceId);

  if (!account) {
    throw ApiError.notFound('Account not found');
  }

  return account;
};

export const getStatus = async (
  workspaceId: string,
  accountId: string
): Promise<ReconcileStatus> => {
  const account = await getAccountOrThrow(workspaceId, accountId);
  const { finalBalance } = await computeAccountBalance(workspaceId, accountId);

  return {
    balance: fromCents(finalBalance),
    lastVerifiedAt: account.lastVerifiedAt?.toISOString() ?? null,
  };
};

export const markVerified = async (workspaceId: string, accountId: string) => {
  await getAccountOrThrow(workspaceId, accountId);
  await accountRepository.updateById(accountId, { lastVerifiedAt: new Date() }, workspaceId);

  return getStatus(workspaceId, accountId);
};

export const clearVerification = async (workspaceId: string, accountId: string) => {
  await getAccountOrThrow(workspaceId, accountId);
  await accountRepository.clearLastVerifiedAt(accountId, workspaceId);

  return getStatus(workspaceId, accountId);
};

export const parseStatement = (file: Express.Multer.File): ReconcileParsedFile => {
  const { rows, format } = parseFile(file.buffer, file.mimetype);

  if (format !== 'credit-card') {
    return { rows: [], problem: 'bankStatement' };
  }

  if (rows.length === 0) {
    return { rows: [], problem: 'noRows' };
  }

  return { rows: markInstallments(rows) };
};

const findCreditCards = async (workspaceId: string): Promise<ReconcileCard[]> => {
  const methods = await paymentMethodRepository.findMany(workspaceId);
  const creditCards = methods.filter(method => method.type === 'Credit Card');
  const usage = await transactionRepository.countByPaymentMethod(workspaceId);

  return creditCards
    .sort(
      (a, b) =>
        (usage.get(String(b._id)) ?? 0) - (usage.get(String(a._id)) ?? 0) ||
        Number(b.isPrimary) - Number(a.isPrimary)
    )
    .map(method => ({
      id: String(method._id),
      billingDay: method.billingDay,
      lastFourDigits: method.lastFourDigits,
    }));
};

const isCardPurchase = (tx: ITransactionPopulated) =>
  tx.type !== 'Transfer' &&
  !!tx.date &&
  (tx.paymentMethod?.type ?? 'Credit Card') === 'Credit Card';

const signedCents = (tx: ITransactionPopulated) => (tx.type === 'Income' ? -tx.amount : tx.amount);

const toCandidate = (tx: ITransactionPopulated): MatchCandidate => {
  const date = dayjs.utc(tx.date).format('YYYY-MM-DD');
  const billingDay = tx.paymentMethod?.billingDay;
  const chargeDate =
    typeof billingDay === 'number' ? getCardChargeDate(new Date(date), billingDay) : new Date(date);

  return {
    id: String(tx._id),
    date,
    chargeDate: dayjs.utc(chargeDate).format('YYYY-MM-DD'),
    cents: signedCents(tx),
  };
};

export const compareStatements = async (
  workspaceId: string,
  accountId: string,
  { rows, cardId }: CompareStatementsDTO
): Promise<ReconcileComparison> => {
  const account = await getAccountOrThrow(workspaceId, accountId);
  const cards = await findCreditCards(workspaceId);
  const defaultCard = cards.find(card => card.id === cardId) ?? cards[0];

  if (!defaultCard) {
    throw ApiError.badRequest('Add a credit card payment method first.');
  }

  const statementDays = rows.map(row => row.statementDate ?? row.date).sort();
  const from = dayjs.utc(statementDays[0]).subtract(CANDIDATE_MARGIN_DAYS, 'day').toDate();
  const to = dayjs
    .utc(statementDays[statementDays.length - 1])
    .add(3, 'day')
    .endOf('day')
    .toDate();
  const [scheduled, { finalBalance, now }] = await Promise.all([
    findScheduledTransactions(workspaceId, { from, to }),
    computeAccountBalance(workspaceId, accountId),
  ]);
  const purchases = scheduled.filter(isCardPurchase);
  const today = new Date(now);

  const { missing, usedIds } = findMissingRows(rows, purchases.map(toCandidate), {
    cards,
    defaultCard,
    checkpointDate: account.checkpointDate ?? new Date(0),
    now: today,
  });

  const purchaseDays = rows
    .filter(row => !row.statementDate)
    .map(row => row.date)
    .sort();
  const extra: ReconcileExtraRow[] = purchases
    .filter(tx => !tx.isVirtual && !tx.isAwaitingApproval && tx.paymentMethod)
    .filter(tx => !usedIds.has(String(tx._id)))
    .filter(tx => {
      const day = dayjs.utc(tx.date).format('YYYY-MM-DD');

      return day >= purchaseDays[0] && day <= purchaseDays[purchaseDays.length - 1];
    })
    .map(tx => ({
      id: String(tx._id),
      date: dayjs.utc(tx.date).format('YYYY-MM-DD'),
      name: tx.name ?? '',
      amount: fromCents(signedCents(tx)),
    }));

  return {
    lyraBalance: fromCents(finalBalance),
    cardId: defaultCard.id,
    missing,
    extra,
    isCoverageIncomplete: isCoverageIncomplete(rows, today),
  };
};

export const addRows = async (
  workspaceId: string,
  userId: string,
  accountId: string,
  { rows }: AddReconciledRowsDTO
): Promise<ReconcileAddResult> => {
  await getAccountOrThrow(workspaceId, accountId);
  await assertRefsBelongToWorkspace(workspaceId, {
    categoryIds: rows.map(row => row.categoryId),
  });

  const paymentMethodIds = [...new Set(rows.map(row => row.paymentMethodId))];
  const found = await paymentMethodRepository.findByIds(paymentMethodIds, workspaceId);

  if (found.length !== paymentMethodIds.length) {
    throw ApiError.notFound('Payment method not found.');
  }

  const importBatchId = new Types.ObjectId();
  const inserted = await transactionRepository.insertMany(
    rows.map(row =>
      buildFileTransaction(row, {
        userId,
        workspaceId,
        accountId,
        importBatchId,
        // The date printed in the file, so importing the same file later flags these rows.
        fingerprintDate: row.originalDate,
      })
    )
  );

  invalidateQuickChipsCache(workspaceId);
  const { balance } = await syncAccountBalance(workspaceId, accountId);

  return { added: inserted.length, balance: fromCents(balance) };
};
