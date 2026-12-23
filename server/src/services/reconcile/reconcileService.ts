import {
  fromCents,
  ReconcileApplyResult,
  ReconcileComparison,
  ReconcileFileKind,
  ReconcilePair,
  ReconcileParsedFile,
  ReconcileStatus,
  toCents,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose, { Types } from 'mongoose';

import { ApiError } from '../../errors/ApiError';
import * as accountRepository from '../../repositories/accountRepository';
import * as paymentMethodRepository from '../../repositories/paymentMethodRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import {
  AddBalancingEntryDTO,
  ApplyReconcileDTO,
  CompareStatementsDTO,
} from '../../schemas/reconcileSchemas';
import { ITransactionPopulated } from '../../types/Transaction';
import { parseFile } from '../../utils/fileParser';
import { computeAccountBalance, setBalanceCheckpoint, syncAccountBalance } from '../balanceService';
import { buildFileTransaction } from '../fileTransaction';
import { invalidateQuickChipsCache } from '../transactions/quickChipsService';
import * as transactionService from '../transactions/transactionService';
import { assertRefsBelongToWorkspace } from '../workspaceRefsService';
import {
  cardTotalsFor,
  chargeDateOf,
  CompareContext,
  compareSide,
  isCoverageIncomplete,
  isStatementFinal,
  LyraRow,
  purchaseRange,
  ReconcileCard,
  splitCardBills,
  toDay,
  toExtraRow,
  toMissingRows,
} from './compareRows';
import { markInstallments } from './installments';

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
    checkpointDate: account.checkpointDate?.toISOString() ?? null,
  };
};

// A confirmed balance becomes the new anchor, the same as typing the balance in by hand,
// so a later file from before it can't add money that is already counted.
export const markVerified = async (workspaceId: string, accountId: string) => {
  await getAccountOrThrow(workspaceId, accountId);
  const { finalBalance } = await computeAccountBalance(workspaceId, accountId);
  await setBalanceCheckpoint(workspaceId, accountId, fromCents(finalBalance));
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
  const kind: ReconcileFileKind = format === 'credit-card' ? 'card' : 'bank';

  if (rows.length === 0) {
    return { rows: [], kind, problem: 'noRows' };
  }

  return { rows: kind === 'card' ? markInstallments(rows) : rows, kind };
};

export const compareStatements = async (
  workspaceId: string,
  accountId: string,
  { rows: cardFileRows, bankRows: bankFileRows, cardId }: CompareStatementsDTO
): Promise<ReconcileComparison> => {
  const account = await getAccountOrThrow(workspaceId, accountId);
  const { cards, bankMethodId } = await findPaymentMethods(workspaceId);
  const defaultCard = cards.find(card => card.id === cardId) ?? cards[0] ?? null;

  if (cardFileRows.length > 0 && !defaultCard) {
    throw ApiError.badRequest('Add a credit card payment method first.');
  }

  const [lyraTransactions, { finalBalance, now }] = await Promise.all([
    findLyraRows(workspaceId, accountId, [...cardFileRows, ...bankFileRows]),
    computeAccountBalance(workspaceId, accountId),
  ]);
  const context: CompareContext = {
    cards,
    defaultCard,
    bankMethodId,
    checkpointDate: account.checkpointDate ?? new Date(0),
    now: new Date(now),
  };
  const lyraRows = lyraTransactions.map(toLyraRow);
  const cardRows = toMissingRows(cardFileRows, 'card', context);
  const { cardBills, bankRows } = splitCardBills(
    toMissingRows(bankFileRows, 'bank', context),
    cardRows,
    lyraRows.filter(row => row.isCard)
  );

  // The bank file is the truth for bank entries, so it chooses among them first.
  const bankSide = compareSide(
    bankRows,
    lyraRows.filter(row => !row.isCard),
    'bank',
    context
  );
  const leftForCards = lyraRows.filter(
    row => row.isCard || bankSide.unmatchedLyra.some(left => left.id === row.id)
  );
  const cardSide = compareSide(cardRows, leftForCards, 'card', context);
  const uploadedCardIds = new Set(cardRows.map(row => row.paymentMethodId));
  const isAfterAnchor = (row: { chargeState: string }) => row.chargeState !== 'beforeCheckpoint';
  const hasRowAfterAnchor = (pair: ReconcilePair) =>
    [...pair.files, ...pair.lyra].some(isAfterAnchor);

  return {
    lyraBalance: fromCents(finalBalance),
    cardId: defaultCard?.id ?? null,
    bankMethodId,
    matchedCount: bankSide.matchedCount + cardSide.matchedCount,
    dateShifted: [...bankSide.dateShifted, ...cardSide.dateShifted].filter(hasRowAfterAnchor),
    suggestions: [...bankSide.suggestions, ...cardSide.suggestions].filter(hasRowAfterAnchor),
    missing: [...bankSide.missing, ...cardSide.missing].filter(isAfterAnchor),
    extra: [
      ...extrasInside(
        bankSide.unmatchedLyra.filter(row => !row.isCard),
        bankRows,
        'bank',
        context
      ),
      ...extrasInside(
        cardSide.unmatchedLyra.filter(
          row => row.isCard && uploadedCardIds.has(row.paymentMethodId)
        ),
        cardRows,
        'card',
        context
      ),
    ].filter(isAfterAnchor),
    cardBills: cardBills.filter(isAfterAnchor),
    cardTotals: cardTotalsFor(
      cardRows,
      lyraRows.filter(row => row.isCard && uploadedCardIds.has(row.paymentMethodId))
    ),
    isCoverageIncomplete: isCoverageIncomplete([...cardRows, ...bankRows], context.now),
    isFinal: isStatementFinal(cardRows, context),
    hasTodayRows: lyraRows.some(row => row.chargeDate === toDay(context.now)),
    skippedCount: [...cardRows, ...bankRows, ...cardBills].filter(row => !isAfterAnchor(row))
      .length,
    checkpointDate: account.checkpointDate?.toISOString() ?? null,
  };
};

// Only rows inside the dates a file covers can be called extra: elsewhere the file is silent.
const extrasInside = (
  rows: LyraRow[],
  fileRows: ReturnType<typeof toMissingRows>,
  source: ReconcileFileKind,
  context: CompareContext
) => {
  const range = purchaseRange(fileRows);

  if (!range) {
    return [];
  }

  return rows
    .filter(row => row.date >= range.from && row.date <= range.to)
    .map(row => toExtraRow(row, source, context));
};

const findPaymentMethods = async (workspaceId: string) => {
  const methods = await paymentMethodRepository.findMany(workspaceId);
  const usage = await transactionRepository.countByPaymentMethod(workspaceId);
  const byUse = [...methods].sort(
    (a, b) =>
      (usage.get(String(b._id)) ?? 0) - (usage.get(String(a._id)) ?? 0) ||
      Number(b.isPrimary) - Number(a.isPrimary)
  );
  const cards: ReconcileCard[] = byUse
    .filter(method => method.type === 'Credit Card')
    .map(method => ({
      id: String(method._id),
      billingDay: method.billingDay,
      lastFourDigits: method.lastFourDigits,
    }));
  const bankMethod = byUse.find(method => method.type !== 'Credit Card');

  return { cards, bankMethodId: bankMethod ? String(bankMethod._id) : null };
};

const findLyraRows = async (
  workspaceId: string,
  accountId: string,
  fileRows: CompareStatementsDTO['rows']
) => {
  const days = fileRows.map(row => row.statementDate ?? row.date).sort();
  const transactions = await transactionRepository.findMany(workspaceId, {
    accountId,
    from: dayjs.utc(days[0]).subtract(CANDIDATE_MARGIN_DAYS, 'day').toDate(),
    to: dayjs
      .utc(days[days.length - 1])
      .add(3, 'day')
      .endOf('day')
      .toDate(),
  });

  return transactions.filter(isComparable);
};

// Future recurring rows and bills still waiting for approval have not moved any money.
const isComparable = (tx: ITransactionPopulated) =>
  tx.type !== 'Transfer' && !!tx.date && !tx.isVirtual && !tx.isAwaitingApproval;

const toLyraRow = (tx: ITransactionPopulated): LyraRow => {
  const date = toDay(tx.date!);
  const isCard = tx.paymentMethod?.type === 'Credit Card';

  return {
    id: String(tx._id),
    date,
    chargeDate: toDay(isCard ? chargeDateOf(date, tx.paymentMethod?.billingDay) : new Date(date)),
    cents: tx.type === 'Income' ? -tx.amount : tx.amount,
    name: tx.name ?? '',
    categoryId: tx.category ? String(tx.category._id) : null,
    paymentMethodId: tx.paymentMethod ? String(tx.paymentMethod._id) : null,
    isCard,
  };
};

export const applyChanges = async (
  workspaceId: string,
  userId: string,
  accountId: string,
  { rows, deletes, moves, updates }: ApplyReconcileDTO
): Promise<ReconcileApplyResult> => {
  await getAccountOrThrow(workspaceId, accountId);
  await assertAddableRows(workspaceId, rows);
  await assertOwnRows(workspaceId, accountId, [...deletes, ...moves, ...updates.map(u => u.id)]);

  const added = await insertRows(workspaceId, userId, accountId, rows);
  const bankMethodId = moves.length ? (await findPaymentMethods(workspaceId)).bankMethodId : null;

  if (moves.length && !bankMethodId) {
    throw ApiError.badRequest('There is no bank payment method to move rows to.');
  }

  for (const id of deletes) {
    await transactionService.deleteTransaction(id, workspaceId, userId);
  }

  for (const id of moves) {
    await transactionService.update(id, { paymentMethodId: bankMethodId! }, workspaceId, userId);
  }

  for (const { id, amount, date } of updates) {
    await transactionService.update(id, { amount, date }, workspaceId, userId);
  }

  const { balance } = await syncAccountBalance(workspaceId, accountId);

  return {
    added,
    changed: deletes.length + moves.length + updates.length,
    balance: fromCents(balance),
  };
};

const assertAddableRows = async (workspaceId: string, rows: ApplyReconcileDTO['rows']) => {
  await assertRefsBelongToWorkspace(workspaceId, {
    categoryIds: rows.map(row => row.categoryId),
  });

  const paymentMethodIds = [
    ...new Set(rows.flatMap(row => (row.paymentMethodId ? [row.paymentMethodId] : []))),
  ];
  const found = await paymentMethodRepository.findByIds(paymentMethodIds, workspaceId);

  if (found.length !== paymentMethodIds.length) {
    throw ApiError.notFound('Payment method not found.');
  }
};

const assertOwnRows = async (workspaceId: string, accountId: string, ids: string[]) => {
  const unique = [...new Set(ids)];
  const found = await transactionRepository.findByIdsOnAccount(unique, workspaceId, accountId);

  if (found.length !== unique.length) {
    throw ApiError.notFound('Transaction not found on this account.');
  }
};

const insertRows = async (
  workspaceId: string,
  userId: string,
  accountId: string,
  rows: ApplyReconcileDTO['rows']
) => {
  if (rows.length === 0) {
    return 0;
  }

  const importBatchId = new Types.ObjectId();
  const inserted = await transactionRepository.insertMany(
    rows.map(row =>
      buildFileTransaction(
        { ...row, paymentMethodId: row.paymentMethodId ?? undefined },
        {
          userId,
          workspaceId,
          accountId,
          importBatchId,
          // The date printed in the file, so importing the same file later flags these rows.
          fingerprintDate: row.originalDate,
        }
      )
    )
  );

  invalidateQuickChipsCache(workspaceId);

  return inserted.length;
};

// Positive closes a gap where Lyra shows more than the bank, so it is money out.
export const addBalancingEntry = async (
  workspaceId: string,
  userId: string,
  accountId: string,
  { amount, name }: AddBalancingEntryDTO
): Promise<ReconcileStatus> => {
  await getAccountOrThrow(workspaceId, accountId);
  await transactionRepository.insert({
    name,
    type: amount > 0 ? 'Expense' : 'Income',
    amount: toCents(Math.abs(amount)),
    date: new Date(toDay(dayjs.utc().add(3, 'hours').toDate())),
    account: new Types.ObjectId(accountId),
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
    source: 'manual',
    isBalancingEntry: true,
  });
  await syncAccountBalance(workspaceId, accountId);

  return markVerified(workspaceId, accountId);
};
