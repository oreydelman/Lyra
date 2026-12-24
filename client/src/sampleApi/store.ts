/* eslint-disable @typescript-eslint/no-explicit-any */
// PREVIEW ONLY. Sample data kept in this browser tab, so trying the preview never reaches the real
// Lyra server. Schedules, numbering and totals run the server's own functions.
import { getLastInstallmentDay } from '@lyra/shared';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { isDueForApproval, isRecordedBeforeItsDay } from '../../../server/src/services/bills/billApproval';
import { getInstallment } from '../../../server/src/services/recurring/installments';
import { isOccurrenceMonth } from '../../../server/src/services/recurring/occurrence';
import {
  buildVirtualTransactions,
  clampedDate,
} from '../../../server/src/services/transactions/buildVirtualTransactions';
import data from './data.json';

dayjs.extend(utc);

export type Row = any;

let nextId = 1;
export const newId = () => (nextId++).toString(16).padStart(24, 'a');
export const now = () => dayjs.utc().add(3, 'hours');
export const today = () => now().startOf('day');
export const cents = (amount: number) => Math.round(amount * 100);

const checkpointDate = today().subtract(3, 'month').toDate().toISOString();
const hasTwoAccounts = new URLSearchParams(window.location.search).get('accounts') === '2';

export const accounts: Row[] = [
  { _id: newId(), name: 'עו"ש', balance: 0, checkpoint: 1200000, checkpointDate, institution: 'בנק', currency: 'ILS', isPrimary: true },
  ...(hasTwoAccounts
    ? [{ _id: newId(), name: 'משותף', balance: 0, checkpoint: 500000, checkpointDate, institution: 'בנק', currency: 'ILS', isPrimary: false }]
    : []),
];
export const categories: Row[] = data.categories;
export const paymentMethods: Row[] = [
  { _id: newId(), name: 'כרטיס אשראי', type: 'Credit Card', billingDay: 10, isPrimary: true },
  { _id: newId(), name: 'הוראת קבע', type: 'Bank Transfer', isPrimary: false, billingDay: null },
];
export let templates: Row[] = [];
export let transactions: Row[] = [];
export const files = new Map<string, Blob>();

export const setTransactions = (rows: Row[]) => {
  transactions = rows;
};
const byId = (rows: Row[], id?: string) => rows.find(row => row._id === id);

export const populate = (row: Row): Row => ({
  ...row,
  category: byId(categories, row.category),
  paymentMethod: byId(paymentMethods, row.paymentMethod),
  account: byId(accounts, row.account),
  fromAccount: byId(accounts, row.fromAccount),
  toAccount: byId(accounts, row.toAccount),
});

export const monthOf = (row: Row) => row.occurrenceMonth ?? dayjs.utc(row.date).format('YYYY-MM');
export const findOccurrence = (templateId: string, month: string) =>
  transactions.find(row => row.templateId === templateId && monthOf(row) === month);

const shared = (template: Row) => ({
  name: template.name,
  note: template.note,
  type: template.type,
  amount: template.amount,
  frequency: template.frequency,
  belongToPreviousMonth: template.belongToPreviousMonth ?? false,
  category: template.category,
  paymentMethod: template.paymentMethod,
  account: template.account,
  fromAccount: template.fromAccount,
  toAccount: template.toAccount,
  templateId: template._id,
  source: 'manual',
});

const stamp = () => ({ _id: newId(), userId: 'sample', createdAt: new Date(), updatedAt: new Date() });

export const generate = (template: Row, upTo: Dayjs = now()) => {
  let month = (template.lastGeneratedDate
    ? dayjs.utc(template.lastGeneratedDate).startOf('month').add(1, 'month')
    : dayjs.utc(template.startDate).startOf('month'));

  for (; !month.isAfter(upTo.startOf('month')); month = month.add(1, 'month')) {
    if (template.endDate && month.isAfter(dayjs.utc(template.endDate).startOf('month'))) break;
    if (!isOccurrenceMonth(template.frequency, template.startDate, month)) continue;

    const date = clampedDate(month.year(), month.month(), template.dayOfMonth);
    if (dayjs.utc(date).isAfter(upTo, 'day')) break;

    const occurrenceMonth = month.format('YYYY-MM');
    template.lastGeneratedDate = date;
    if (template.skippedMonths?.includes(occurrenceMonth)) continue;

    const recorded = findOccurrence(template._id, occurrenceMonth);
    const needsApproval = isDueForApproval(template, date);
    if (recorded) {
      if (needsApproval && isRecordedBeforeItsDay(recorded, template, date)) recorded.isAwaitingApproval = true;
      continue;
    }

    transactions.push({
      ...stamp(),
      ...shared(template),
      date,
      occurrenceMonth,
      isAwaitingApproval: needsApproval || undefined,
    });
  }
};

const lastChargedMonth = (endDate: string, dayOfMonth: number) => {
  const end = dayjs.utc(endDate);
  const charge = clampedDate(end.year(), end.month(), dayOfMonth);

  return end.isBefore(charge, 'day') ? end.startOf('month').subtract(1, 'day').toDate() : end.toDate();
};

export const refs = (body: Row) => ({
  category: body.categoryId,
  paymentMethod: body.paymentMethodId,
  account: body.accountId,
  fromAccount: body.fromAccountId,
  toAccount: body.toAccountId,
});

export const addTemplate = (body: Row, createdAt = new Date()) => {
  const template = {
    ...stamp(),
    createdAt,
    ...refs(body),
    frequency: body.frequency,
    dayOfMonth: body.dayOfMonth,
    startDate: new Date(body.startDate),
    endDate: body.installmentCount
      ? new Date(getLastInstallmentDay(body.startDate, body.installmentCount))
      : body.endDate && lastChargedMonth(body.endDate, body.dayOfMonth),
    installmentCount: body.installmentCount,
    name: body.name,
    note: body.note,
    type: body.type,
    amount: cents(body.amount),
    belongToPreviousMonth: body.belongToPreviousMonth ?? false,
    isActive: true,
    kind: body.installmentCount ? 'regular' : body.kind,
    providerId: body.providerId,
    cancelUrl: body.cancelUrl,
    billType: body.billType,
    skippedMonths: [],
  };
  templates.push(template);
  generate(template);

  return template;
};

export const saveOccurrence = (template: Row, body: Row) => {
  const month = dayjs.utc(body.occurrenceDate);
  const occurrenceMonth = month.format('YYYY-MM');
  const recorded = findOccurrence(template._id, occurrenceMonth);
  const date = body.date ? new Date(body.date) : clampedDate(month.year(), month.month(), template.dayOfMonth);
  const defined = Object.fromEntries(
    Object.entries({ ...refs(body), name: body.name, note: body.note, belongToPreviousMonth: body.belongToPreviousMonth })
      .filter(([, value]) => value !== undefined)
  );
  const keepsAmount = template.kind === 'bill' && recorded;
  const fields = {
    ...shared(template),
    ...defined,
    amount: body.amount !== undefined ? cents(body.amount) : keepsAmount ? recorded.amount : template.amount,
    date,
    occurrenceMonth,
  };

  if (recorded) {
    if (recorded.isAwaitingApproval && fields.amount !== recorded.amount) recorded.isAwaitingApproval = false;

    return Object.assign(recorded, fields);
  }

  const isEstimated =
    fields.amount === template.amount && !dayjs.utc(date).isAfter(now(), 'day') && isDueForApproval(template, date);
  const row = { ...stamp(), ...fields, isAwaitingApproval: isEstimated || undefined };
  transactions.push(row);

  return row;
};

export const splitTemplate = (existing: Row, { fromDate, occurrenceDate, ...body }: Row) => {
  const point = dayjs.utc(occurrenceDate ?? fromDate).startOf('month');
  const month = point.format('YYYY-MM');
  const installment = getInstallment(existing, month);
  const next = {
    ...existing,
    ...stamp(),
    ...refs(body),
    name: body.name ?? existing.name,
    note: body.note ?? existing.note,
    amount: cents(body.amount),
    belongToPreviousMonth: body.belongToPreviousMonth,
    startDate: point.toDate(),
    firstInstallmentNumber: installment?.number,
    lastGeneratedDate: null,
    skippedMonths: (existing.skippedMonths ?? []).filter((skipped: string) => skipped >= month),
  };
  existing.endDate = point.subtract(1, 'day').toDate();
  templates.push(next);

  const moved = transactions.filter(row => row.templateId === existing._id && monthOf(row) >= month);
  transactions = transactions.filter(row => !moved.includes(row));

  if (existing.kind === 'bill') {
    transactions.push(...moved.map(row => ({ ...row, ...shared(next), amount: row.amount })));
  }

  saveOccurrence(next, { occurrenceDate: occurrenceDate ?? fromDate, amount: next.kind === 'bill' ? body.amount : undefined });
  generate(next);

  if (existing.kind !== 'bill') {
    moved
      .filter(row => row.attachments?.length)
      .forEach(row => {
        saveOccurrence(next, { occurrenceDate: `${monthOf(row)}-01` }).attachments = row.attachments;
      });
  }

  return next;
};

export const listRows = (from: Date, to: Date) => {
  const inRange = transactions
    .filter(row => new Date(row.date) >= from && new Date(row.date) <= to)
    .map(populate);
  const active = templates.filter(template => template.isActive && new Date(template.startDate) <= to).map(populate);
  const occupied = new Set(transactions.filter(row => row.templateId).map(row => `${row.templateId}|${monthOf(row)}`));

  return [...inRange, ...buildVirtualTransactions(active, inRange, from, to, occupied)];
};

export const withInstallment = (row: Row) => {
  const template = byId(templates, String(row.templateId));

  return template ? { ...row, installment: getInstallment(template, monthOf(row)) } : row;
};

const seed = () => {
  const category = (key: string) => categories.find(item => item.key === key)?._id;
  const [card, bank] = paymentMethods.map(method => method._id);
  const start = (monthsBack: number, day: number) =>
    today().subtract(monthsBack, 'month').startOf('month').date(day).format('YYYY-MM-DD');
  const series = (name: string, key: string, amount: number, day: number, monthsBack: number, extra: Row = {}) =>
    addTemplate(
      { name, type: 'Expense', amount, frequency: 'Monthly', startDate: start(monthsBack, day), dayOfMonth: day, categoryId: category(key), paymentMethodId: bank, accountId: accounts[0]._id, kind: 'regular', ...extra },
      today().subtract(monthsBack, 'month').startOf('month').toDate()
    );
  const buy = (name: string, key: string, amount: number, daysAgo: number, paymentMethod = card) =>
    transactions.push({ ...stamp(), name, type: 'Expense', amount: cents(amount), date: today().subtract(daysAgo, 'day').toDate(), category: category(key), paymentMethod, account: accounts[0]._id, belongToPreviousMonth: false, source: 'manual' });

  series('משכורת', 'salary', 14500, 1, 2, { type: 'Income', kind: undefined });
  series('שכר דירה', 'housing', 5200, 1, 2);
  series('Netflix', 'subscriptions', 55.9, 12, 2, { kind: 'subscription', providerId: 'netflix', paymentMethodId: card });
  series('חשבון חשמל', 'utilities', 380, today().date(), 1, { kind: 'bill', billType: 'electricity' });
  series('חדר כושר', 'health', 199, 5, 2, { kind: undefined, paymentMethodId: card });
  transactions
    .filter(row => row.isAwaitingApproval && dayjs.utc(row.date).isBefore(today()))
    .forEach(row => Object.assign(row, { isAwaitingApproval: false, amount: 36540 }));

  [2, 6, 11, 17, 24, 33].forEach((daysAgo, index) => buy('סופר', 'groceries', index === 0 ? 197 : 140 + index * 23, daysAgo));
  [1, 4, 9, 15].forEach(daysAgo => buy('קפה', 'dining_out', 15, daysAgo));
  [5, 19].forEach(daysAgo => buy('דלק', 'transportation', 260, daysAgo));
  buy('סרט', 'entertainment', 88, 7);
};

seed();
