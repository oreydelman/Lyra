import {
  CreateRecurringTemplateDTO,
  DeactivateFromDTO,
  fromCents,
  getLastInstallmentDay,
  MaterializeRecurringOccurrenceDTO,
  SetSeriesEndDTO,
  SkipRecurringOccurrenceDTO,
  SplitRecurringTemplateDTO,
  toCents,
  UpdateFixedExpenseDetailsDTO,
  UpdateRecurringTemplateDTO,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose, { Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import Account from '../models/Account';
import Category from '../models/Category';
import PaymentMethod from '../models/PaymentMethod';
import { IRecurringTemplate } from '../models/RecurringTemplate';
import { ITransaction } from '../models/Transaction';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import type { TemplateRowsFrom } from '../repositories/transactionRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import { isCategoryCompatibleWithTransactionType } from '../utils/categoryCompatibility';
import { fingerprintForTransaction } from '../utils/importFingerprint';
import * as analyticsService from './analyticsService';
import * as attachmentService from './attachmentService';
import { markBalancesStale } from './balance/dailyRefresh';
import { syncAllAccountsForWorkspace } from './balanceService';
import {
  BILLS_IN_ESTIMATE,
  confirmsAwaitingBill,
  estimateBillAmount,
  isDueForApproval,
  isRecordedBeforeItsDay,
} from './bills/billApproval';
import { buildFixedExpenses } from './recurring/buildFixedExpenses';
import { getContinuationStart, isContinuationOf } from './recurring/continuation';
import { normalizeFixedExpenseDetails } from './recurring/fixedExpenseDetails';
import { getInstallment, getOccurrenceMonth } from './recurring/installments';
import { isOccurrenceMonth } from './recurring/occurrence';
import { clampedDate } from './transactions/buildVirtualTransactions';
import { invalidateQuickChipsCache } from './transactions/quickChipsService';
import {
  assertCompleteForType,
  assertSeriesCanChangeType,
  mergeForType,
  StoredTypedFields,
  TypedFields,
  unusedFieldsFor,
} from './transactions/typeChange';

dayjs.extend(utc);

type RefFields = {
  categoryId?: string;
  accountId?: string;
  paymentMethodId?: string;
  fromAccountId?: string;
  toAccountId?: string;
};

const validateRefs = async (
  type: 'Income' | 'Expense' | 'Transfer',
  refs: RefFields,
  workspaceId: string
) => {
  const workspaceFilter = { workspaceId: new Types.ObjectId(workspaceId) };

  if (type === 'Income' || type === 'Expense') {
    if (refs.categoryId) {
      const category = await Category.findOne({ _id: refs.categoryId, ...workspaceFilter });

      if (!category) {
        throw ApiError.badRequest('Invalid category for this workspace');
      }

      if (!isCategoryCompatibleWithTransactionType(category.type, type)) {
        throw ApiError.badRequest(
          `Category type mismatch: category is ${category.type} but template is ${type}`
        );
      }
    }

    if (refs.accountId) {
      const account = await Account.findOne({ _id: refs.accountId, ...workspaceFilter });

      if (!account) {
        throw ApiError.badRequest('Invalid account for this workspace');
      }
    }
  }

  if (type === 'Transfer') {
    if (refs.fromAccountId) {
      const fromAccount = await Account.findOne({
        _id: refs.fromAccountId,
        ...workspaceFilter,
      });

      if (!fromAccount) {
        throw ApiError.badRequest('Invalid fromAccount for this workspace');
      }
    }

    if (refs.toAccountId) {
      const toAccount = await Account.findOne({
        _id: refs.toAccountId,
        ...workspaceFilter,
      });

      if (!toAccount) {
        throw ApiError.badRequest('Invalid toAccount for this workspace');
      }
    }
  }

  if (!refs.paymentMethodId) {
    throw ApiError.badRequest('Payment method is required');
  }

  const paymentMethod = await PaymentMethod.findOne({
    _id: refs.paymentMethodId,
    ...workspaceFilter,
  });

  if (!paymentMethod) {
    throw ApiError.badRequest('Invalid payment method for this workspace');
  }
};

export const getByWorkspace = async (workspaceId: string) => {
  const templates = await recurringTemplateRepository.findMany(workspaceId);

  return templates.map(t => ({ ...t, amount: fromCents(t.amount) }));
};

export const getById = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const template = await recurringTemplateRepository.findById(id, workspaceId);

  if (!template) {
    throw ApiError.notFound('Recurring template not found');
  }

  const continuation = await findContinuation(template, workspaceId);

  return {
    ...template,
    amount: fromCents(template.amount),
    continuedFrom: continuation?.startDate ?? null,
  };
};

const findContinuation = async (template: IRecurringTemplate, workspaceId: string) => {
  const continuationStart = getContinuationStart(template.endDate);

  if (!continuationStart) {
    return undefined;
  }

  const candidates = await recurringTemplateRepository.findActiveStartingOn(
    continuationStart,
    workspaceId
  );

  return candidates.find(candidate => isContinuationOf(template, candidate));
};

export const create = async (
  dto: CreateRecurringTemplateDTO,
  userId: string,
  workspaceId: string
) => {
  await validateRefs(dto.type, dto, workspaceId);

  const mapped: Omit<IRecurringTemplate, '_id'> = {
    userId: new Types.ObjectId(userId),
    workspaceId: new Types.ObjectId(workspaceId),
    frequency: dto.frequency,
    dayOfMonth: dto.dayOfMonth,
    startDate: new Date(dto.startDate),
    ...toSeriesLength(dto),
    name: dto.name,
    note: dto.note,
    type: dto.type,
    amount: toCents(dto.amount),
    belongToPreviousMonth: dto.belongToPreviousMonth ?? false,
    category: dto.categoryId ? new Types.ObjectId(dto.categoryId) : undefined,
    paymentMethod: dto.paymentMethodId ? new Types.ObjectId(dto.paymentMethodId) : undefined,
    account: dto.accountId ? new Types.ObjectId(dto.accountId) : undefined,
    fromAccount: dto.fromAccountId ? new Types.ObjectId(dto.fromAccountId) : undefined,
    toAccount: dto.toAccountId ? new Types.ObjectId(dto.toAccountId) : undefined,
    isActive: true,
    lastGeneratedDate: null,
    ...normalizeFixedExpenseDetails(
      dto.type,
      dto.installmentCount ? INSTALLMENT_DETAILS : dto
    ),
  };

  const created = await recurringTemplateRepository.insert(mapped);

  void analyticsService
    .track(userId, 'recurring_created')
    .catch(err => console.error('Failed to track recurring_created:', err));

  return { ...created.toObject(), amount: fromCents(created.amount) };
};

// Installments are never a subscription or a bill, so nobody is asked what they are.
const INSTALLMENT_DETAILS = { kind: 'regular' } as const;

const toSeriesLength = ({
  installmentCount,
  startDate,
  endDate,
  dayOfMonth,
}: CreateRecurringTemplateDTO): Pick<IRecurringTemplate, 'endDate' | 'installmentCount'> => {
  if (installmentCount) {
    return { installmentCount, endDate: new Date(getLastInstallmentDay(startDate, installmentCount)) };
  }

  return { endDate: endDate ? toLastChargedMonth(new Date(endDate), dayOfMonth) : undefined };
};

// Schedules read an end date by its month only, so a series that ends before that month's charge
// has to end with the month before it.
const toLastChargedMonth = (endDate: Date, dayOfMonth: number) => {
  const end = dayjs.utc(endDate);
  const chargeInEndMonth = clampedDate(end.year(), end.month(), dayOfMonth);

  return end.isBefore(chargeInEndMonth, 'day')
    ? end.startOf('month').subtract(1, 'day').toDate()
    : endDate;
};

export const update = async (
  id: string,
  dto: UpdateRecurringTemplateDTO,
  workspaceId: string,
  userId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const existing = await recurringTemplateRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Recurring template not found');
  }

  const effectiveType = (dto.type ?? existing.type) as 'Income' | 'Expense' | 'Transfer';

  await validateRefs(effectiveType, dto, workspaceId);

  const mapped: Partial<IRecurringTemplate> = {};

  if (dto.frequency !== undefined) mapped.frequency = dto.frequency;
  if (dto.dayOfMonth !== undefined) mapped.dayOfMonth = dto.dayOfMonth;
  if (dto.startDate !== undefined) mapped.startDate = new Date(dto.startDate);
  if (dto.endDate !== undefined) mapped.endDate = new Date(dto.endDate);
  if (dto.name !== undefined) mapped.name = dto.name;
  if (dto.note !== undefined) mapped.note = dto.note;
  if (dto.type !== undefined) mapped.type = dto.type;
  if (dto.amount !== undefined) mapped.amount = toCents(dto.amount);
  if (dto.belongToPreviousMonth !== undefined)
    mapped.belongToPreviousMonth = dto.belongToPreviousMonth;
  if (dto.categoryId !== undefined) mapped.category = new Types.ObjectId(dto.categoryId);
  if (dto.paymentMethodId !== undefined)
    mapped.paymentMethod = new Types.ObjectId(dto.paymentMethodId);
  if (dto.accountId !== undefined) mapped.account = new Types.ObjectId(dto.accountId);
  if (dto.fromAccountId !== undefined) mapped.fromAccount = new Types.ObjectId(dto.fromAccountId);
  if (dto.toAccountId !== undefined) mapped.toAccount = new Types.ObjectId(dto.toAccountId);

  await recurringTemplateRepository.updateById(id, mapped, workspaceId);

  const updated =
    dto.kind !== undefined
      ? await recurringTemplateRepository.replaceFixedExpenseDetails(
          id,
          normalizeFixedExpenseDetails(effectiveType, dto),
          workspaceId
        )
      : await recurringTemplateRepository.findById(id, workspaceId);

  if (!updated) {
    throw ApiError.internal('Unexpected error updating recurring template');
  }

  return { ...updated, amount: fromCents(updated.amount) };
};

export const deleteTemplate = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const existing = await recurringTemplateRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Recurring template not found');
  }

  const deleted = await recurringTemplateRepository.remove(id, workspaceId);

  if (!deleted) {
    throw ApiError.internal('Unexpected error deleting recurring template');
  }

  return { ...deleted, amount: fromCents(deleted.amount) };
};

export const createWithTransactions = async (
  dto: CreateRecurringTemplateDTO,
  userId: string,
  workspaceId: string
) => {
  const template = await create(dto, userId, workspaceId);
  const rawTransactions = await generatePendingTransactions(userId);
  await syncAllAccountsForWorkspace(workspaceId);
  const transactions = rawTransactions.map(tx => ({
    ...tx.toObject(),
    amount: fromCents(tx.amount),
  }));

  return { template, transactions };
};

const deleteTemplateTransactionsFrom = async (
  templateId: string,
  from: TemplateRowsFrom,
  workspaceId: string
) => {
  const fileIds = await attachmentService.collectFileIdsForTransactions(
    transactionRepository.templateRowsFromFilter(templateId, workspaceId, from)
  );

  await transactionRepository.deleteByTemplateIdFromDate(templateId, workspaceId, from);
  await attachmentService.deleteFiles(fileIds);
};

const occurrenceMonthOf = (occurrenceDate?: string) =>
  occurrenceDate ? dayjs.utc(occurrenceDate).format('YYYY-MM') : undefined;

export const deactivateFrom = async (
  templateId: string,
  dto: DeactivateFromDTO,
  workspaceId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(templateId)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const existing = await recurringTemplateRepository.findById(templateId, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Recurring template not found');
  }

  const fromPoint = dayjs.utc(dto.occurrenceDate ?? dto.fromDate).startOf('month');
  const startMonth = dayjs.utc(existing.startDate).startOf('month');
  const isDeletingFromStart = fromPoint.isSame(startMonth, 'month');

  if (isDeletingFromStart) {
    await recurringTemplateRepository.updateById(templateId, { isActive: false }, workspaceId);
  } else {
    const endOfPrevMonth = fromPoint.subtract(1, 'day').toDate();
    await recurringTemplateRepository.updateById(
      templateId,
      { endDate: endOfPrevMonth },
      workspaceId
    );
  }

  // The exact date, not the month start: a row moved into an earlier month must not take that
  // month's own occurrence down with it.
  await deleteTemplateTransactionsFrom(
    templateId,
    { date: new Date(dto.fromDate), occurrenceMonth: occurrenceMonthOf(dto.occurrenceDate) },
    workspaceId
  );
  await syncAllAccountsForWorkspace(workspaceId);

  const updated = await recurringTemplateRepository.findById(templateId, workspaceId);

  return updated ? { ...updated, amount: fromCents(updated.amount) } : null;
};

// Changes only when the series ends: its payments, and what was edited on each, stay as they are.
export const setSeriesEnd = async (
  id: string,
  { endDate }: SetSeriesEndDTO,
  workspaceId: string
) => {
  const existing = await findExistingTemplate(id, workspaceId);

  await assertEndCanChange(existing, workspaceId);

  const lastDay = endDate ? toLastChargedMonth(new Date(endDate), existing.dayOfMonth) : null;

  if (lastDay && dayjs.utc(lastDay).isBefore(dayjs.utc(existing.startDate).startOf('month'))) {
    throw ApiError.badRequest('validation.endDateAfterStart');
  }

  await recurringTemplateRepository.setSeriesEnd(
    id,
    { endDate: lastDay, lastGeneratedDate: generatedUpTo(existing, lastDay) },
    workspaceId
  );

  if (lastDay) {
    const firstMonthAfter = dayjs.utc(lastDay).startOf('month').add(1, 'month');

    await deleteTemplateTransactionsFrom(
      id,
      { date: firstMonthAfter.toDate(), occurrenceMonth: firstMonthAfter.format('YYYY-MM') },
      workspaceId
    );
  }

  // A later end can bring back months that already passed.
  await generatePendingTransactions(existing.userId.toString());
  await syncAllAccountsForWorkspace(workspaceId);

  return getById(id, workspaceId);
};

const assertEndCanChange = async (existing: IRecurringTemplate, workspaceId: string) => {
  if (existing.installmentCount) {
    throw ApiError.badRequest('The number of installments decides when they end');
  }

  if (!existing.isActive) {
    throw ApiError.badRequest('A cancelled series has no end date to change');
  }

  if (await findContinuation(existing, workspaceId)) {
    throw ApiError.conflict('This series continues as a separate one');
  }
};

// Months after the new end no longer count as generated, so a later end can bring them back.
const generatedUpTo = ({ lastGeneratedDate, dayOfMonth }: IRecurringTemplate, lastDay: Date | null) => {
  if (!lastGeneratedDate || !lastDay || !dayjs.utc(lastGeneratedDate).isAfter(lastDay, 'month')) {
    return lastGeneratedDate;
  }

  const lastMonth = dayjs.utc(lastDay);

  return clampedDate(lastMonth.year(), lastMonth.month(), dayOfMonth);
};

export const splitTemplate = async (
  templateId: string,
  dto: SplitRecurringTemplateDTO,
  workspaceId: string,
  userId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(templateId)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const existing = await recurringTemplateRepository.findById(templateId, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Recurring template not found');
  }

  const { fromDate, occurrenceDate, ...changes } = dto;
  const splitPoint = dayjs.utc(occurrenceDate ?? fromDate).startOf('month');
  const endOfPrevMonth = splitPoint.subtract(1, 'day').toDate();
  const effectiveType = (changes.type ?? existing.type) as 'Income' | 'Expense' | 'Transfer';

  const isTypeChanging = effectiveType !== existing.type;
  let refs: TypedFields = changes;

  if (isTypeChanging) {
    assertSeriesCanChangeType(existing);
    refs = mergeForType(effectiveType, changes, toStoredFields(existing));

    const amount = changes.amount ?? fromCents(existing.amount);

    assertCompleteForType(effectiveType, refs, amount, fromDate);
  }

  await validateRefs(effectiveType, refs, workspaceId);

  await recurringTemplateRepository.updateById(
    templateId,
    { endDate: endOfPrevMonth },
    workspaceId
  );

  const newTemplateData: Omit<IRecurringTemplate, '_id'> = {
    userId: existing.userId,
    workspaceId: new Types.ObjectId(workspaceId),
    frequency: changes.frequency ?? existing.frequency,
    dayOfMonth: changes.dayOfMonth ?? existing.dayOfMonth,
    startDate: splitPoint.toDate(),
    ...continuedSeriesLength(existing, splitPoint, changes.endDate),
    name: changes.name ?? existing.name,
    note: changes.note ?? existing.note,
    type: effectiveType,
    amount: changes.amount !== undefined ? toCents(changes.amount) : existing.amount,
    belongToPreviousMonth: changes.belongToPreviousMonth ?? existing.belongToPreviousMonth,
    category: changes.categoryId ? new Types.ObjectId(changes.categoryId) : existing.category,
    paymentMethod: changes.paymentMethodId
      ? new Types.ObjectId(changes.paymentMethodId)
      : existing.paymentMethod,
    account: changes.accountId ? new Types.ObjectId(changes.accountId) : existing.account,
    fromAccount: changes.fromAccountId
      ? new Types.ObjectId(changes.fromAccountId)
      : existing.fromAccount,
    toAccount: changes.toAccountId ? new Types.ObjectId(changes.toAccountId) : existing.toAccount,
    isActive: true,
    lastGeneratedDate: null,
    skippedMonths: carriedSkippedMonths(existing.skippedMonths, splitPoint),
    ...normalizeFixedExpenseDetails(effectiveType, {
      kind: changes.kind ?? existing.kind,
      providerId: changes.providerId ?? existing.providerId,
      cancelUrl: changes.cancelUrl ?? existing.cancelUrl,
      billType: changes.billType ?? existing.billType,
    }),
  };

  if (isTypeChanging) {
    unusedFieldsFor(effectiveType).forEach(field => delete newTemplateData[field]);
  }

  const newTemplate = await recurringTemplateRepository.insert(newTemplateData);

  const newTemplateId = String(newTemplate._id);
  const isBill = newTemplateData.kind === 'bill';

  if (isBill) {
    // Recorded bills carry real amounts, so they move to the new rule instead of being
    // deleted and generated again from the estimate.
    await transactionRepository.moveToTemplate(
      templateId,
      splitPoint.toDate(),
      toRecordedRowChanges(newTemplateId, newTemplateData),
      workspaceId
    );
  }

  const rowsWithFiles = isBill
    ? []
    : await removeRowsKeepingFiles(
        templateId,
        { date: splitPoint.toDate(), occurrenceMonth: occurrenceMonthOf(occurrenceDate) },
        workspaceId
      );

  await materializeOccurrence(
    newTemplateId,
    { occurrenceDate: occurrenceDate ?? fromDate, amount: isBill ? changes.amount : undefined },
    workspaceId
  );

  await generatePendingTransactions(userId).catch(err =>
    console.error('Failed to generate pending transactions after split:', err)
  );
  await returnFilesToTheirMonths(newTemplateId, rowsWithFiles, workspaceId);
  await syncAllAccountsForWorkspace(workspaceId);

  return {
    oldTemplate: existing,
    newTemplate: { ...newTemplate.toObject(), amount: fromCents(newTemplate.amount) },
  };
};

// The new series still ends, and counts its payments, where the old one did.
const continuedSeriesLength = (
  existing: IRecurringTemplate,
  splitPoint: dayjs.Dayjs,
  newEndDate?: string
): Pick<IRecurringTemplate, 'endDate' | 'installmentCount' | 'firstInstallmentNumber'> => {
  const installment = getInstallment(existing, splitPoint.format('YYYY-MM'));

  if (installment) {
    return {
      endDate: existing.endDate,
      installmentCount: installment.count,
      firstInstallmentNumber: installment.number,
    };
  }

  return { endDate: newEndDate ? new Date(newEndDate) : existing.endDate };
};

const removeRowsKeepingFiles = async (
  templateId: string,
  from: TemplateRowsFrom,
  workspaceId: string
) => {
  const rowsWithFiles = await transactionRepository.findRowsWithAttachments(
    transactionRepository.templateRowsFromFilter(templateId, workspaceId, from)
  );

  await transactionRepository.deleteByTemplateIdFromDate(templateId, workspaceId, from);

  return rowsWithFiles;
};

// The rebuilt rows are new records, so each file is attached again to the payment of its month.
const returnFilesToTheirMonths = async (
  templateId: string,
  rowsWithFiles: Awaited<ReturnType<typeof transactionRepository.findRowsWithAttachments>>,
  workspaceId: string
) => {
  for (const row of rowsWithFiles) {
    const month = dayjs.utc(`${getOccurrenceMonth(row)}-01`);
    const rebuilt =
      (await transactionRepository.findOneByTemplateAndMonth(
        templateId,
        workspaceId,
        month.year(),
        month.month()
      )) ??
      (await materializeOccurrence(templateId, { occurrenceDate: month.toISOString() }, workspaceId));

    await transactionRepository.setAttachments(
      String(rebuilt._id),
      workspaceId,
      row.attachments ?? []
    );
  }
};

// Deleted occurrences from the cut onwards now belong to the new series.
const carriedSkippedMonths = (skippedMonths: string[] | undefined, splitPoint: dayjs.Dayjs) =>
  (skippedMonths ?? []).filter(month => month >= splitPoint.format('YYYY-MM'));

const toRecordedRowChanges = (
  templateId: string,
  template: Omit<IRecurringTemplate, '_id'>
): Partial<ITransaction> => ({
  templateId: new Types.ObjectId(templateId),
  name: template.name,
  note: template.note,
  category: template.category,
  paymentMethod: template.paymentMethod,
  account: template.account,
  frequency: template.frequency,
  belongToPreviousMonth: template.belongToPreviousMonth,
});

const estimateAmount = async (template: IRecurringTemplate) => {
  const recentAmounts = await transactionRepository.findRecentApprovedAmounts(
    template._id,
    BILLS_IN_ESTIMATE
  );

  return estimateBillAmount(recentAmounts, template.amount);
};

export const getFixedExpenses = async (workspaceId: string) => {
  const templates = await recurringTemplateRepository.findActiveExpensesPopulated(workspaceId);
  const { items, totals } = buildFixedExpenses(templates, dayjs.utc().add(3, 'hours').toDate());

  return {
    items: items.map(({ template, kind, nextDate, monthlyAmount, yearlyAmount, installment }) => ({
      _id: template._id.toString(),
      name: template.name ?? '',
      kind,
      frequency: template.frequency,
      amount: fromCents(template.amount),
      nextDate,
      endDate: template.endDate ?? null,
      monthlyAmount: fromCents(monthlyAmount),
      yearlyAmount: fromCents(yearlyAmount),
      providerId: template.providerId ?? null,
      cancelUrl: template.cancelUrl ?? null,
      billType: template.billType ?? null,
      installment: installment ?? null,
      category: template.category ?? null,
      paymentMethod: template.paymentMethod ?? null,
    })),
    totals: { monthly: fromCents(totals.monthly), yearly: fromCents(totals.yearly) },
  };
};

export const updateFixedExpenseDetails = async (
  id: string,
  dto: UpdateFixedExpenseDetailsDTO,
  workspaceId: string
) => {
  const existing = await findExistingTemplate(id, workspaceId);

  if (existing.type !== 'Expense') {
    throw ApiError.badRequest('Only expenses can be fixed expenses');
  }

  if (existing.installmentCount) {
    throw ApiError.badRequest('Installments cannot be marked as another kind of expense');
  }

  const updated = await recurringTemplateRepository.replaceFixedExpenseDetails(
    id,
    normalizeFixedExpenseDetails(existing.type, dto),
    workspaceId
  );

  if (!updated) {
    throw ApiError.internal('Unexpected error updating recurring template');
  }

  return { ...updated, amount: fromCents(updated.amount) };
};

// Stops a recurring expense from today: occurrences already due are recorded first, so the
// history stays complete, and nothing is generated or forecast after it.
export const cancelTemplate = async (id: string, workspaceId: string, userId: string) => {
  const existing = await findExistingTemplate(id, workspaceId);

  if (!existing.isActive) {
    return { ...existing, amount: fromCents(existing.amount) };
  }

  const generated = await generatePendingTransactions(userId);

  if (generated.length > 0) {
    await syncAllAccountsForWorkspace(workspaceId);
  }

  const now = new Date();
  const updated = await recurringTemplateRepository.updateById(
    id,
    { isActive: false, cancelledAt: now, endDate: earlierOf(existing.endDate, now) },
    workspaceId
  );

  if (!updated) {
    throw ApiError.internal('Unexpected error cancelling recurring template');
  }

  return { ...updated, amount: fromCents(updated.amount) };
};

const earlierOf = (endDate: Date | undefined, now: Date) =>
  endDate && endDate < now ? endDate : now;

const findExistingTemplate = async (id: string, workspaceId: string) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const existing = await recurringTemplateRepository.findById(id, workspaceId);

  if (!existing) {
    throw ApiError.notFound('Recurring template not found');
  }

  return existing;
};

// Deletes a payment that has no row yet: the series remembers to leave that month out.
export const skipOccurrence = async (
  id: string,
  { occurrenceDate }: SkipRecurringOccurrenceDTO,
  workspaceId: string
) => {
  await findExistingTemplate(id, workspaceId);

  const occurrence = dayjs.utc(occurrenceDate);

  if (!occurrence.isValid()) {
    throw ApiError.badRequest('Invalid occurrence date');
  }

  const recorded = await transactionRepository.findOneByTemplateAndMonth(
    id,
    workspaceId,
    occurrence.year(),
    occurrence.month()
  );

  if (recorded) {
    throw ApiError.conflict('This payment was already recorded');
  }

  await recurringTemplateRepository.addSkippedMonth(id, workspaceId, occurrence.format('YYYY-MM'));
};

export const materializeOccurrence = async (
  templateId: string,
  dto: MaterializeRecurringOccurrenceDTO,
  workspaceId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(templateId)) {
    throw ApiError.badRequest('Invalid recurring template ID');
  }

  const template = await recurringTemplateRepository.findById(templateId, workspaceId);

  if (!template) {
    throw ApiError.notFound('Recurring template not found');
  }

  const occurrence = dayjs.utc(dto.occurrenceDate);

  if (!occurrence.isValid()) {
    throw ApiError.badRequest('Invalid occurrence date');
  }

  const effectiveType = (dto.type ?? template.type) as 'Income' | 'Expense' | 'Transfer';

  const existing = await transactionRepository.findOneByTemplateAndMonth(
    templateId,
    workspaceId,
    occurrence.year(),
    occurrence.month()
  );

  const differsFromTemplate = effectiveType !== template.type;
  const differsFromRow = existing !== null && effectiveType !== existing.type;
  const isTypeChanging = differsFromTemplate || differsFromRow;
  const refs = isTypeChanging
    ? mergeForType(effectiveType, dto, toStoredFields(template))
    : {
        categoryId: dto.categoryId ?? template.category?.toString(),
        accountId: dto.accountId ?? template.account?.toString(),
        paymentMethodId: dto.paymentMethodId ?? template.paymentMethod?.toString(),
        fromAccountId: dto.fromAccountId ?? template.fromAccount?.toString(),
        toAccountId: dto.toAccountId ?? template.toAccount?.toString(),
      };

  if (isTypeChanging) {
    assertSeriesCanChangeType(template);

    const amount = dto.amount ?? fromCents(template.amount);

    assertCompleteForType(effectiveType, refs, amount, dto.date ?? dto.occurrenceDate);
  }

  await validateRefs(effectiveType, refs, workspaceId);

  const txDate = dto.date
    ? new Date(dto.date)
    : clampedDate(occurrence.year(), occurrence.month(), template.dayOfMonth);

  const buildTxData = (fallbackAmount: number): Omit<ITransaction, '_id'> => ({
    name: dto.name ?? template.name ?? '',
    note: dto.note ?? template.note,
    type: effectiveType,
    amount: dto.amount !== undefined ? toCents(dto.amount) : fallbackAmount,
    date: txDate,
    frequency: template.frequency,
    belongToPreviousMonth: dto.belongToPreviousMonth ?? template.belongToPreviousMonth ?? false,
    category: dto.categoryId ? new Types.ObjectId(dto.categoryId) : template.category,
    paymentMethod: dto.paymentMethodId
      ? new Types.ObjectId(dto.paymentMethodId)
      : template.paymentMethod,
    account: dto.accountId ? new Types.ObjectId(dto.accountId) : template.account,
    fromAccount: dto.fromAccountId ? new Types.ObjectId(dto.fromAccountId) : template.fromAccount,
    toAccount: dto.toAccountId ? new Types.ObjectId(dto.toAccountId) : template.toAccount,
    userId: template.userId,
    workspaceId: new Types.ObjectId(workspaceId),
    templateId: new Types.ObjectId(templateId),
    occurrenceMonth: existing?.occurrenceMonth ?? occurrence.format('YYYY-MM'),
    source: 'manual',
  });

  const removedFields = isTypeChanging ? unusedFieldsFor(effectiveType) : [];
  const buildTypedTxData = (fallbackAmount: number) => {
    const txData = buildTxData(fallbackAmount);

    removedFields.forEach(field => delete txData[field]);

    return txData;
  };

  if (existing) {
    // A recorded bill keeps its own amount unless a new one is given.
    const txData = buildTypedTxData(template.kind === 'bill' ? existing.amount : template.amount);

    if (confirmsAwaitingBill(existing, txData.amount)) {
      txData.isAwaitingApproval = false;
      txData.importFingerprint = fingerprintForTransaction(txData);
    }

    const updated = await transactionRepository.updateById(
      existing._id.toString(),
      txData,
      workspaceId,
      removedFields
    );

    if (!updated) {
      throw ApiError.internal('Unexpected error updating materialized occurrence');
    }

    await syncAllAccountsForWorkspace(workspaceId);

    if (template.workspaceId) {
      invalidateQuickChipsCache(template.workspaceId.toString());
    }

    return { ...updated, amount: fromCents(updated.amount) };
  }

  const txData = buildTypedTxData(template.amount);

  if (isStillEstimated(template, txData)) {
    txData.isAwaitingApproval = true;
  } else {
    txData.importFingerprint = fingerprintForTransaction(txData);
  }

  const created = await transactionRepository.insert(txData);

  if (template.workspaceId) {
    invalidateQuickChipsCache(template.workspaceId.toString());
  }

  await syncAllAccountsForWorkspace(workspaceId);

  return { ...created.toObject(), amount: fromCents(created.amount) };
};

// A bill whose day already came but was not recorded yet, saved with nobody saying what it cost.
const isStillEstimated = (
  template: IRecurringTemplate,
  { amount, date }: Pick<ITransaction, 'amount' | 'date'>
) => {
  const today = dayjs.utc().add(3, 'hours');

  return (
    !!date &&
    amount === template.amount &&
    !dayjs.utc(date).isAfter(today, 'day') &&
    isDueForApproval(template, date)
  );
};

const toStoredFields = (record: IRecurringTemplate): StoredTypedFields => ({
  name: record.name,
  category: record.category,
  account: record.account,
  fromAccount: record.fromAccount,
  toAccount: record.toAccount,
  paymentMethod: record.paymentMethod,
});

// Per-user cron-driven generator. Templates query stays userId-scoped (findActiveByUser),
// updates use the userId-variant repo helper. Both flip when the cron path moves to workspace iteration.
export const generatePendingTransactions = async (
  userId: string,
  upToDate: Date = dayjs.utc().add(3, 'hours').toDate()
) => {
  const templates = await recurringTemplateRepository.findActiveByUser(userId);
  const created: Awaited<ReturnType<typeof transactionRepository.insert>>[] = [];
  const upToMonth = dayjs.utc(upToDate).startOf('month');

  for (const template of templates) {
    const startMonth = dayjs.utc(template.startDate).startOf('month');

    if (startMonth.isAfter(upToMonth)) {
      continue;
    }

    const fromMonth = template.lastGeneratedDate
      ? dayjs.utc(template.lastGeneratedDate).startOf('month').add(1, 'month')
      : startMonth;

    if (fromMonth.isAfter(upToMonth)) {
      continue;
    }

    if (template.endDate && dayjs.utc(template.endDate).startOf('month').isBefore(fromMonth)) {
      continue;
    }

    let lastMonth: dayjs.Dayjs | null = null;
    let current = fromMonth;

    while (!current.isAfter(upToMonth)) {
      if (template.endDate && current.isAfter(dayjs.utc(template.endDate).startOf('month'))) {
        break;
      }

      if (!isOccurrenceMonth(template.frequency, template.startDate, current)) {
        current = current.add(1, 'month');
        continue;
      }

      const txDate = clampedDate(current.year(), current.month(), template.dayOfMonth);

      if (dayjs.utc(txDate).startOf('day').isAfter(dayjs.utc(upToDate).startOf('day'))) {
        break;
      }

      if (template.skippedMonths?.includes(current.format('YYYY-MM'))) {
        lastMonth = current;
        current = current.add(1, 'month');
        continue;
      }

      const alreadyMaterialized = template.workspaceId
        ? await transactionRepository.findOneByTemplateAndMonth(
            template._id as string,
            template.workspaceId.toString(),
            current.year(),
            current.month()
          )
        : null;

      const needsApproval = isDueForApproval(template, txDate);

      if (alreadyMaterialized) {
        if (needsApproval && isRecordedBeforeItsDay(alreadyMaterialized, template, txDate)) {
          await transactionRepository.updateById(
            String(alreadyMaterialized._id),
            { isAwaitingApproval: true },
            template.workspaceId!.toString()
          );
          markBalancesStale(template.workspaceId!.toString());
        }

        lastMonth = current;
        current = current.add(1, 'month');
        continue;
      }

      const txData: Omit<ITransaction, '_id'> = {
        name: template.name ?? '',
        note: template.note,
        type: template.type,
        amount: needsApproval ? await estimateAmount(template) : template.amount,
        isAwaitingApproval: needsApproval || undefined,
        date: txDate,
        frequency: template.frequency,
        belongToPreviousMonth: template.belongToPreviousMonth ?? false,
        category: template.category,
        paymentMethod: template.paymentMethod,
        account: template.account,
        fromAccount: template.fromAccount,
        toAccount: template.toAccount,
        userId: template.userId,
        workspaceId: template.workspaceId,
        templateId: new Types.ObjectId(template._id as string),
        occurrenceMonth: current.format('YYYY-MM'),
        source: 'manual',
      };

      if (!needsApproval) {
        txData.importFingerprint = fingerprintForTransaction(txData);
      }

      const tx = await transactionRepository.insert(txData);

      created.push(tx);
      // template.workspaceId is set by Step 1.5 stamping + the migration backfill.
      if (template.workspaceId) {
        invalidateQuickChipsCache(template.workspaceId.toString());
        markBalancesStale(template.workspaceId.toString());
      }
      lastMonth = current;
      current = current.add(1, 'month');
    }

    if (lastMonth) {
      await recurringTemplateRepository.updateByIdForUser(
        template._id as string,
        {
          lastGeneratedDate: clampedDate(lastMonth.year(), lastMonth.month(), template.dayOfMonth),
        },
        userId
      );
    }
  }

  return created;
};
