import { CreateTransactionDTO, fromCents, toCents, UpdateTransactionDTO } from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose, { Types } from 'mongoose';

import { ApiError } from '../../errors/ApiError';
import { AUTOMATION_SOURCES, ITransaction, TransactionSource } from '../../models/Transaction';
import User from '../../models/User';
import * as categoryRepository from '../../repositories/categoryRepository';
import * as recurringTemplateRepository from '../../repositories/recurringTemplateRepository';
import * as transactionRepository from '../../repositories/transactionRepository';
import {
  GetTransactionCalendarQuery,
  GetTransactionsOptions,
  GetTransactionSummaryQuery,
} from '../../schemas/transactionSchemas';
import { ITransactionPopulated } from '../../types/Transaction';
import { TransactionCalendar } from '../../types/TransactionCalendar';
import { isCategoryCompatibleWithTransactionType } from '../../utils/categoryCompatibility';
import { fingerprintForTransaction } from '../../utils/importFingerprint';
import {
  expandTransactions,
  filterTemplatesByQueryFilters,
  filterTransactionsByDateRange,
  getEffectiveMonth,
  sortAndPaginate,
  sumIncomeAndExpenses,
  summarizeSingleMonth,
  summarizeWholeYear,
} from '../../utils/transaction';
import * as accountService from '../accountService';
import * as analyticsService from '../analyticsService';
import * as attachmentService from '../attachmentService';
import { findScheduledTransactions } from '../balance/findScheduledTransactions';
import { computeAccountBalance, getBalanceForecast, syncBalancesFor } from '../balanceService';
import { confirmsAwaitingBill } from '../bills/billApproval';
import { getInstallment, getOccurrenceMonth } from '../recurring/installments';
import { assertRefsBelongToWorkspace } from '../workspaceRefsService';
import { buildCalendarDays, flattenEvents } from './buildCalendarDays';
import { buildVirtualTransactions, occurrenceMonthRange } from './buildVirtualTransactions';
import { invalidateQuickChipsCache } from './quickChipsService';
import {
  assertCompleteForType,
  assertSeriesCanChangeType,
  mergeForType,
  unusedFieldsFor,
} from './typeChange';

dayjs.extend(utc);

type TxWithEffective = ITransactionPopulated & {
  effectiveYear: number;
  effectiveMonth: number;
};

// options is GetTransactionsQuery when called from HTTP controller (fully validated)
// and GetTransactionsOptions when called from internal callers (partial)
export const findAll = async (workspaceId: string, options: GetTransactionsOptions = {}) => {
  const {
    page,
    limit,
    from,
    to,
    targetYear,
    targetMonth,
    sort,
    sortBy,
    search,
    categoryIds,
    paymentMethodIds,
    accountIds,
    accountId,
    type,
    expandTransfers = true,
  } = options;
  const resolvedAccountIds = accountIds ?? (accountId ? [accountId] : undefined);

  const transactions = await transactionRepository.findMany(workspaceId, options);

  if (from && to) {
    const templates = await recurringTemplateRepository.findActiveForDateRangePopulated(
      workspaceId,
      from,
      to
    );
    const matchingTemplates = filterTemplatesByQueryFilters(
      templates,
      categoryIds,
      paymentMethodIds,
      resolvedAccountIds
    );
    const { fromMonth, toMonth } = occurrenceMonthRange(from, to);
    const occupiedOccurrences = await transactionRepository.findOccurrenceMonths(
      workspaceId,
      matchingTemplates.map(template => String(template._id)),
      fromMonth,
      toMonth
    );
    const virtualTransactions = buildVirtualTransactions(
      matchingTemplates,
      transactions,
      from,
      to,
      occupiedOccurrences
    );

    transactions.push(...virtualTransactions);
  }

  const expandedTransactions = expandTransfers ? expandTransactions(transactions) : transactions;

  const txWithEffectiveMonth = expandedTransactions.map(tx => {
    const { year, month } = getEffectiveMonth(tx);

    return { ...tx, effectiveYear: year, effectiveMonth: month };
  });

  let filtered = filterTransactionsByDateRange(txWithEffectiveMonth, from, to);

  if (targetYear != null && targetMonth != null) {
    filtered = (filtered as TxWithEffective[]).filter(
      tx => tx.effectiveYear === targetYear && tx.effectiveMonth === targetMonth
    );
  }

  if (search) {
    const term = search.trim().toLowerCase();
    filtered = filtered.filter(t => t.name?.toLowerCase().includes(term));
  }

  if (type) {
    filtered = filtered.filter(tx => tx.type === type);
  }

  const { income, expenses } = sumIncomeAndExpenses(filtered);
  const result = sortAndPaginate(filtered, sort, page, limit, sortBy);

  return {
    ...result,
    data: (await withInstallments(result.data, workspaceId)).map(tx => ({
      ...tx,
      amount: fromCents(tx.amount),
    })),
    totals: {
      income: fromCents(income),
      expenses: fromCents(expenses),
      net: fromCents(income - expenses),
    },
  };
};

// Saved payments only point to their series, which knows how many payments there are.
export const withInstallments = async <Row extends ITransactionPopulated>(
  rows: Row[],
  workspaceId: string
): Promise<Row[]> => {
  const templateIds = rows.flatMap(row =>
    row.templateId && !row.isVirtual ? [row.templateId.toString()] : []
  );

  if (templateIds.length === 0) {
    return rows;
  }

  const templates = await recurringTemplateRepository.findInstallmentsByIds(
    [...new Set(templateIds)],
    workspaceId
  );
  const templatesById = new Map(templates.map(template => [String(template._id), template]));

  return rows.map(row => {
    const template = templatesById.get(String(row.templateId));

    return template && !row.isVirtual
      ? { ...row, installment: getInstallment(template, getOccurrenceMonth(row)) }
      : row;
  });
};

export const getTransactionById = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid transaction ID');
  }

  const transaction = await transactionRepository.findById(id, workspaceId);

  if (!transaction) {
    throw ApiError.notFound('Transaction not found');
  }

  return { ...transaction, amount: fromCents(transaction.amount) };
};

export const getTransactionSummary = async (
  workspaceId: string,
  query: GetTransactionSummaryQuery
) => {
  const { year, month, accountId, from } = query;

  // Cached PWA clients still add this response to the balance to build their projection.
  // Remove together with `from` once they have refreshed.
  if (month !== undefined && accountId && from) {
    return toLegacyProjection(await getBalanceForecast(workspaceId, accountId, { year, month }));
  }

  const targetMonthStart =
    month !== undefined ? new Date(Date.UTC(year, month, 1)) : new Date(Date.UTC(year, 0, 1));
  const fromDate = dayjs.utc(targetMonthStart).subtract(1, 'month').startOf('month').toDate();
  const endDate =
    month !== undefined
      ? new Date(Date.UTC(year, month + 2, 1))
      : new Date(Date.UTC(year + 1, 0, 1));

  const transactions = await findScheduledTransactions(workspaceId, {
    accountId,
    from: fromDate,
    to: endDate,
  });

  if (month !== undefined) {
    const result = summarizeSingleMonth(transactions, year, month, accountId);

    return {
      monthlyIncome: fromCents(result.monthlyIncome),
      monthlyExpenses: fromCents(result.monthlyExpenses),
    };
  }

  return summarizeWholeYear(transactions, year, accountId).map(bucket => ({
    ...bucket,
    monthlyIncome: fromCents(bucket.monthlyIncome),
    monthlyExpenses: fromCents(bucket.monthlyExpenses),
  }));
};

const toLegacyProjection = ({
  expectedIncome,
  expectedExpenses,
}: Awaited<ReturnType<typeof getBalanceForecast>>) => ({
  monthlyIncome: expectedIncome,
  monthlyExpenses: expectedExpenses,
  pendingPriorIncome: 0,
  pendingPriorExpenses: 0,
});

const UPCOMING_WINDOW_DAYS = 30;

export const getTransactionCalendar = async (
  workspaceId: string,
  { from, to, accountId }: GetTransactionCalendarQuery
): Promise<TransactionCalendar> => {
  const now = dayjs.utc().add(3, 'hours');
  const rangeStart = dayjs.utc(from);
  const rangeEnd = dayjs.utc(to).endOf('day');
  const upcomingStart = now.startOf('day');
  const upcomingEnd = upcomingStart.add(UPCOMING_WINDOW_DAYS, 'day').endOf('day');
  // Starts a month early because card purchases are charged on the next billing day, and
  // always spans today so balances can be walked from the current balance to any range.
  const fetchFrom = (now.isBefore(rangeStart) ? now : rangeStart).subtract(1, 'month').toDate();
  const fetchTo = (upcomingEnd.isAfter(rangeEnd) ? upcomingEnd : rangeEnd).toDate();

  const transactions = await findScheduledTransactions(workspaceId, {
    accountId,
    from: fetchFrom,
    to: fetchTo,
  });

  const balanceContext = accountId
    ? await buildCalendarBalanceContext(workspaceId, accountId, now.toDate())
    : undefined;

  return {
    days: buildCalendarDays(transactions, rangeStart, rangeEnd, accountId, balanceContext),
    upcoming: flattenEvents(buildCalendarDays(transactions, upcomingStart, upcomingEnd, accountId)),
  };
};

const buildCalendarBalanceContext = async (workspaceId: string, accountId: string, now: Date) => {
  const { finalBalance, checkpointDate } = await computeAccountBalance(workspaceId, accountId);

  return { currentBalance: finalBalance, now, checkpointDate: new Date(checkpointDate) };
};

export const countAll = async (
  workspaceId: string
): Promise<{ total: number; recurringTemplates: number }> => {
  const [total, recurringTemplates] = await Promise.all([
    transactionRepository.countByWorkspace(workspaceId),
    recurringTemplateRepository.countActiveByWorkspace(workspaceId),
  ]);

  return { total, recurringTemplates };
};

type TransactionRefFields = Pick<
  UpdateTransactionDTO,
  'categoryId' | 'accountId' | 'fromAccountId' | 'toAccountId' | 'paymentMethodId'
>;

const assertTransactionRefsBelongToWorkspace = async (
  workspaceId: string,
  refs: TransactionRefFields,
  type: ITransaction['type']
) => {
  await assertRefsBelongToWorkspace(workspaceId, {
    categoryIds: [refs.categoryId],
    accountIds: [refs.accountId, refs.fromAccountId, refs.toAccountId],
    paymentMethodIds: [refs.paymentMethodId],
  });

  if (refs.categoryId && (type === 'Expense' || type === 'Income')) {
    await assertCategoryFitsType(workspaceId, refs.categoryId, type);
  }
};

const assertCategoryFitsType = async (
  workspaceId: string,
  categoryId: string,
  type: 'Expense' | 'Income'
) => {
  const category = await categoryRepository.findById(categoryId, workspaceId);

  if (category && !isCategoryCompatibleWithTransactionType(category.type, type)) {
    throw ApiError.badRequest(
      `Category type mismatch: category is ${category.type} but transaction is ${type}`
    );
  }
};

export const create = async (
  data: CreateTransactionDTO,
  userId: string,
  workspaceId: string,
  source: TransactionSource = 'manual',
  sourceMerchant: string | null = null
) => {
  const isAutomation = AUTOMATION_SOURCES.includes(source);

  await assertTransactionRefsBelongToWorkspace(workspaceId, data, data.type);

  const mapped: Omit<ITransaction, '_id'> = {
    name: data.name ?? '',
    note: data.note,
    type: data.type,
    amount: toCents(data.amount),
    belongToPreviousMonth: data.belongToPreviousMonth ?? false,
    date: data.date ? new Date(data.date) : undefined,
    category: data.categoryId ? new Types.ObjectId(data.categoryId) : undefined,
    paymentMethod: data.paymentMethodId ? new Types.ObjectId(data.paymentMethodId) : undefined,
    account: data.accountId ? new Types.ObjectId(data.accountId) : undefined,
    fromAccount: data.fromAccountId ? new Types.ObjectId(data.fromAccountId) : undefined,
    toAccount: data.toAccountId ? new Types.ObjectId(data.toAccountId) : undefined,
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
    source,
    sourceMerchant,
    reviewedAt: isAutomation ? null : undefined,
  };

  mapped.importFingerprint = fingerprintForTransaction(mapped);

  const created = await transactionRepository.insert(mapped);

  invalidateQuickChipsCache(workspaceId);
  await syncBalancesFor(workspaceId, [data.accountId, data.fromAccountId, data.toAccountId]);
  const accounts = await accountService.findAll(workspaceId);

  void Promise.all([
    User.findByIdAndUpdate(userId, {
      $set: { 'activity.lastActiveAt': new Date() },
    }),
    analyticsService.track(userId, 'transaction_created'),
  ]).catch(err => console.error('Failed to track transaction activity:', err));

  created.amount = fromCents(created.amount);

  return { transaction: created, accounts };
};

export const update = async (
  id: string,
  data: UpdateTransactionDTO,
  workspaceId: string,
  userId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid transaction ID');
  }

  const existing = await transactionRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Transaction not found');
  }

  const newType = data.type ?? existing.type;
  const isTypeChanging = newType !== existing.type;

  if (isTypeChanging) {
    await assertTypeCanChange(existing, data, workspaceId);
  } else {
    await assertTransactionRefsBelongToWorkspace(workspaceId, data, newType);
  }

  const mapped: Partial<ITransaction> = {};

  if (data.name !== undefined) mapped.name = data.name;
  if (data.note !== undefined) mapped.note = data.note;
  if (data.type !== undefined) mapped.type = data.type;
  if (data.amount !== undefined) mapped.amount = toCents(data.amount);
  if (data.belongToPreviousMonth !== undefined)
    mapped.belongToPreviousMonth = data.belongToPreviousMonth;
  if (data.date !== undefined) mapped.date = new Date(data.date);
  if (data.categoryId !== undefined) mapped.category = new Types.ObjectId(data.categoryId);
  if (data.paymentMethodId !== undefined)
    mapped.paymentMethod = new Types.ObjectId(data.paymentMethodId);
  if (data.accountId !== undefined) mapped.account = new Types.ObjectId(data.accountId);
  if (data.fromAccountId !== undefined) mapped.fromAccount = new Types.ObjectId(data.fromAccountId);
  if (data.toAccountId !== undefined) mapped.toAccount = new Types.ObjectId(data.toAccountId);

  const affectsFingerprint =
    data.date !== undefined ||
    data.amount !== undefined ||
    data.type !== undefined ||
    data.accountId !== undefined;

  if (affectsFingerprint) {
    const fingerprint = fingerprintForTransaction({
      userId,
      account: data.accountId ?? existing.account?._id?.toString(),
      date: mapped.date ?? existing.date,
      amount: mapped.amount ?? existing.amount,
      type: mapped.type ?? existing.type,
    });

    if (fingerprint) {
      mapped.importFingerprint = fingerprint;
    }
  }

  const becomesReviewed =
    AUTOMATION_SOURCES.includes(existing.source) &&
    existing.reviewedAt == null &&
    (data.categoryId !== undefined || isTypeChanging);

  if (becomesReviewed) {
    mapped.reviewedAt = new Date();
  }

  if (confirmsAwaitingBill(existing, mapped.amount)) {
    mapped.isAwaitingApproval = false;
  }

  const updated = await transactionRepository.updateById(
    id,
    mapped,
    workspaceId,
    isTypeChanging ? unusedFieldsFor(newType) : []
  );

  if (!updated) {
    throw ApiError.internal('Unexpected error updating transaction');
  }

  invalidateQuickChipsCache(workspaceId);
  await syncBalancesFor(workspaceId, [
    existing.account?._id.toString(),
    existing.fromAccount?._id.toString(),
    existing.toAccount?._id.toString(),
    data.accountId,
    data.fromAccountId,
    data.toAccountId,
  ]);
  const accounts = await accountService.findAll(workspaceId);

  void analyticsService
    .track(userId, 'transaction_updated')
    .catch(err => console.error('Failed to track transaction_updated:', err));

  return { transaction: { ...updated, amount: fromCents(updated.amount) }, accounts };
};

const assertTypeCanChange = async (
  existing: ITransactionPopulated,
  data: UpdateTransactionDTO & { type?: ITransaction['type'] },
  workspaceId: string
) => {
  const newType = data.type ?? existing.type;
  const template = existing.templateId
    ? await recurringTemplateRepository.findById(existing.templateId.toString(), workspaceId)
    : null;

  assertSeriesCanChangeType(template);

  const merged = mergeForType(newType, data, existing);
  const amount = data.amount ?? fromCents(existing.amount);

  assertCompleteForType(newType, merged, amount, data.date ?? existing.date?.toISOString());
  await assertTransactionRefsBelongToWorkspace(workspaceId, merged, newType);
};

// The series has to remember a deleted occurrence: an upcoming one would reappear as a virtual row,
// and a past one would be generated again once the series is rebuilt by a "this and future" edit.
const skipDeletedOccurrence = async (deleted: ITransactionPopulated, workspaceId: string) => {
  if (!deleted.templateId || !deleted.date) {
    return;
  }

  await recurringTemplateRepository.addSkippedMonth(
    deleted.templateId.toString(),
    workspaceId,
    getOccurrenceMonth(deleted)
  );
};

export const deleteTransaction = async (id: string, workspaceId: string, userId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid transaction ID');
  }

  const existing = await transactionRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Transaction not found');
  }

  const deleted = await transactionRepository.remove(id, workspaceId);

  if (!deleted) {
    throw ApiError.internal('Unexpected error deleting transaction');
  }

  await attachmentService.deleteFiles((existing.attachments ?? []).map(file => file.fileId));
  await skipDeletedOccurrence(existing, workspaceId);
  invalidateQuickChipsCache(workspaceId);
  await syncBalancesFor(workspaceId, [
    existing.account?._id.toString(),
    existing.fromAccount?._id.toString(),
    existing.toAccount?._id.toString(),
  ]);

  void analyticsService
    .track(userId, 'transaction_deleted')
    .catch(err => console.error('Failed to track transaction_deleted:', err));

  return { ...deleted, amount: fromCents(deleted.amount) };
};
