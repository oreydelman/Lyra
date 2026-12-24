/* eslint-disable @typescript-eslint/no-explicit-any */
// PREVIEW ONLY. Answers every request of the app from the sample data in store.ts.
import { AxiosAdapter, AxiosError, AxiosResponse } from 'axios';
import dayjs from 'dayjs';

import { forecastBalance, balanceSinceCheckpoint, toBalanceDeltas, toBudgetMonth } from '../../../server/src/services/balance/ledger';
import { buildFixedExpenses } from '../../../server/src/services/recurring/buildFixedExpenses';
import { buildCalendarDays, flattenEvents } from '../../../server/src/services/transactions/buildCalendarDays';
import {
  expandTransactions,
  filterTemplatesByQueryFilters,
  filterTransactionsByDateRange,
  getEffectiveMonth,
  sortAndPaginate,
  summarizeSingleMonth,
  summarizeWholeYear,
  sumIncomeAndExpenses,
} from '../../../server/src/utils/transaction';
import data from './data.json';
import * as store from './store';

const { cents, now, populate, today } = store;

class SampleError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const find = (rows: store.Row[], id: string) => {
  const row = rows.find(item => item._id === id);

  if (!row) {
    throw new SampleError(404, 'Not found in the sample data');
  }

  return row;
};

const balanceOf = (account: store.Row) => {
  const rows = store.listRows(new Date(0), now().toDate()).filter(row => !row.isVirtual);

  return balanceSinceCheckpoint(account.checkpoint, toBalanceDeltas(rows, account._id), {
    after: new Date(account.checkpointDate),
    upTo: now().toDate(),
  });
};

const listAccounts = () =>
  store.accounts.map(({ checkpoint, ...account }) => ({
    ...account,
    balance: balanceOf({ ...account, checkpoint }) / 100,
    checkpointBalance: checkpoint / 100,
  }));

const listTransactions = (query: URLSearchParams) => {
  const list = (key: string) => query.get(key)?.split(',').filter(Boolean);
  const year = query.get('year') && Number(query.get('year'));
  const month = query.get('month') && Number(query.get('month')) - 1;
  const hasMonth = typeof year === 'number' && typeof month === 'number';
  const from = hasMonth ? new Date(Date.UTC(year, month, 1)) : new Date(0);
  const to = hasMonth ? new Date(Date.UTC(year, month + 2, 0, 23, 59, 59, 999)) : now().toDate();
  let rows: store.Row[] = filterTemplatesByQueryFilters(
    store.listRows(from, to) as any,
    list('categoryIds'),
    list('paymentMethodIds'),
    list('accountIds')
  );
  rows = query.get('expandTransfers') === 'false' ? rows : expandTransactions(rows as any);

  if (hasMonth) {
    rows = filterTransactionsByDateRange(rows as any, from, to).filter(row => {
      const effective = getEffectiveMonth(row);

      return effective.year === year && effective.month === month;
    });
  }

  const search = query.get('search')?.toLowerCase();
  const type = query.get('type');
  rows = rows.filter(row => (!search || row.name?.toLowerCase().includes(search)) && (!type || row.type === type));

  const { income, expenses } = sumIncomeAndExpenses(rows as any);
  const page = sortAndPaginate(
    rows,
    (query.get('sort') as 'asc') ?? 'desc',
    Number(query.get('page') ?? 1),
    Number(query.get('limit')) || undefined,
    (query.get('sortBy') as 'date') ?? 'date'
  );

  return {
    data: page.data.map(row => ({ ...store.withInstallment(row), amount: row.amount / 100 })),
    pagination: page.pagination,
    totals: { income: income / 100, expenses: expenses / 100, net: (income - expenses) / 100 },
  };
};

const fixedExpenses = () => {
  const { items, totals } = buildFixedExpenses(
    store.templates.filter(template => template.type === 'Expense' && template.isActive && !template.cancelledAt).map(populate) as any,
    now().toDate()
  );

  return {
    items: items.map(({ template, kind, nextDate, monthlyAmount, yearlyAmount, installment }) => ({
      _id: String(template._id),
      name: template.name,
      kind,
      frequency: template.frequency,
      amount: template.amount / 100,
      nextDate,
      endDate: template.endDate ?? null,
      monthlyAmount: monthlyAmount / 100,
      yearlyAmount: yearlyAmount / 100,
      providerId: template.providerId ?? null,
      cancelUrl: template.cancelUrl ?? null,
      billType: template.billType ?? null,
      installment: installment ?? null,
      category: template.category ?? null,
    })),
    totals: { monthly: totals.monthly / 100, yearly: totals.yearly / 100 },
  };
};

const pendingBills = () =>
  store.transactions
    .filter(row => row.isAwaitingApproval)
    .map(row => ({
      transactionId: row._id,
      name: row.name,
      billType: store.templates.find(template => template._id === row.templateId)?.billType ?? null,
      amount: row.amount / 100,
      date: row.date,
      createdAt: row.createdAt,
      attachments: row.attachments ?? [],
    }));

const quickChips = () => {
  const groups = new Map<string, store.Row[]>();
  store.transactions
    .filter(row => row.type === 'Expense' && !row.templateId && new Date(row.date) <= now().toDate())
    .forEach(row => {
      const key = [row.name, row.category, row.paymentMethod].join('|');
      groups.set(key, [...(groups.get(key) ?? []), row]);
    });

  return [...groups.values()]
    .filter(rows => rows.length >= 2)
    .sort((a, b) => b.length - a.length)
    .slice(0, 5)
    .map(rows => {
      const latest = rows.reduce((a, b) => (new Date(a.date) >= new Date(b.date) ? a : b));

      return { id: `real-${latest.name}`, name: latest.name, amount: latest.amount / 100, categoryId: latest.category, paymentMethodId: latest.paymentMethod, isSeed: false };
    });
};

const forecast = (accountId: string, year: number, month: number) => {
  const account = find(store.accounts, accountId);
  const rows = store.listRows(
    now().subtract(1, 'month').startOf('month').toDate(),
    dayjs.utc(new Date(Date.UTC(year, month, 1))).add(1, 'month').endOf('month').toDate()
  );
  const result = forecastBalance(
    toBalanceDeltas(rows, accountId),
    { currentBalance: balanceOf(account), now: now().toDate(), checkpointDate: new Date(account.checkpointDate) },
    toBudgetMonth({ year, month })
  );

  return Object.fromEntries(Object.entries(result).map(([key, value]) => [key, value / 100]));
};

const calendar = (query: URLSearchParams) => {
  const from = dayjs.utc(query.get('from'));
  const to = dayjs.utc(query.get('to')).endOf('day');
  const accountId = query.get('accountId') ?? undefined;
  const end = today().add(30, 'day').endOf('day');
  const rows = store.listRows(
    (now().isBefore(from) ? now() : from).subtract(1, 'month').toDate(),
    (end.isAfter(to) ? end : to).toDate()
  );
  const account = store.accounts.find(item => item._id === accountId);

  return {
    days: buildCalendarDays(rows, from, to, accountId, account && {
      currentBalance: balanceOf(account),
      now: now().toDate(),
      checkpointDate: new Date(account.checkpointDate),
    }),
    upcoming: flattenEvents(buildCalendarDays(rows, today(), end, accountId)),
  };
};

const summary = (query: URLSearchParams) => {
  const year = Number(query.get('year'));
  const accountId = query.get('accountId') ?? undefined;
  const rows = store.listRows(new Date(Date.UTC(year - 1, 10, 1)), new Date(Date.UTC(year + 1, 2, 1)));
  const inShekels = (bucket: store.Row) => ({ ...bucket, monthlyIncome: bucket.monthlyIncome / 100, monthlyExpenses: bucket.monthlyExpenses / 100 });

  return query.get('month')
    ? inShekels(summarizeSingleMonth(rows, year, Number(query.get('month')) - 1, accountId))
    : summarizeWholeYear(rows, year, accountId).map(inShekels);
};

const defined = (fields: store.Row) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));

const addTransaction = (body: store.Row) => {
  const row = {
    _id: store.newId(), createdAt: new Date(), updatedAt: new Date(), ...store.refs(body), name: body.name, note: body.note, type: body.type,
    amount: cents(body.amount), date: new Date(body.date), belongToPreviousMonth: body.belongToPreviousMonth ?? false, source: 'manual',
  };
  store.transactions.push(row);

  return { transaction: { ...row, amount: body.amount }, accounts: listAccounts() };
};

const updateTransaction = (id: string, body: store.Row) => {
  const row = find(store.transactions, id);
  const amount = cents(body.amount);

  if (row.isAwaitingApproval && amount !== row.amount) {
    row.isAwaitingApproval = false;
  }

  Object.assign(row, defined({ ...store.refs(body), name: body.name, note: body.note, type: body.type, amount, date: body.date && new Date(body.date), belongToPreviousMonth: body.belongToPreviousMonth }));

  return { transaction: { ...row, amount: body.amount }, accounts: listAccounts() };
};

const skipMonth = (templateId: string, month: string) => {
  const template = find(store.templates, templateId);
  template.skippedMonths = [...(template.skippedMonths ?? []), month];
};

const deleteTransaction = (id: string) => {
  const row = find(store.transactions, id);
  store.setTransactions(store.transactions.filter(item => item !== row));

  if (row.templateId) {
    skipMonth(row.templateId, store.monthOf(row));
  }

  return { accounts: listAccounts() };
};

const stopFrom = (templateId: string, { fromDate, occurrenceDate }: store.Row) => {
  const template = find(store.templates, templateId);
  const point = dayjs.utc(occurrenceDate ?? fromDate).startOf('month');

  if (point.isSame(dayjs.utc(template.startDate), 'month')) {
    template.isActive = false;
  } else {
    template.endDate = point.subtract(1, 'day').toDate();
  }

  store.setTransactions(
    store.transactions.filter(row => row.templateId !== templateId || store.monthOf(row) < point.format('YYYY-MM'))
  );

  return template;
};

const attach = (id: string, body: FormData) => {
  const file = body.get('file') as File;
  const row = find(store.transactions, id);
  const attachment = { fileId: store.newId(), name: String(body.get('name')), mime: file.type, size: file.size, uploadedAt: new Date() };
  store.files.set(attachment.fileId, file);
  row.attachments = [...(row.attachments ?? []), attachment];

  return attachment;
};

type Handler = (ids: string[], body: any, query: URLSearchParams) => unknown;

const routes: [string, RegExp, Handler][] = [
  ['get', /^\/api\/auth\/me$/, () => data.user],
  ['get', /^\/api\/accounts$/, listAccounts],
  ['get', /^\/api\/accounts\/(\w+)\/forecast$/, ([id], _, query) => forecast(id, Number(query.get('year')), Number(query.get('month')) - 1)],
  ['get', /^\/api\/accounts\/(\w+)\/linked-transactions$/, ([id]) => ({ count: store.transactions.filter(row => row.account === id).length })],
  ['get', /^\/api\/categories$/, () => store.categories],
  ['get', /^\/api\/payment-methods$/, () => store.paymentMethods],
  ['get', /^\/api\/workspaces$/, () => data.workspaces],
  ['get', /^\/api\/notifications$/, () => pendingBills().map(bill => ({ id: `billApproval-${bill.transactionId}`, type: 'billApproval', section: 'action', createdAt: bill.createdAt, data: bill }))],
  ['get', /^\/api\/bills\/pending$/, pendingBills],
  ['post', /^\/api\/bills\/(\w+)\/approve$/, ([id], { amount }) => Object.assign(find(store.transactions, id), { amount: cents(amount), isAwaitingApproval: false })],
  ['get', /^\/api\/transactions$/, (_, __, query) => listTransactions(query)],
  ['post', /^\/api\/transactions$/, (_, body) => addTransaction(body)],
  ['get', /^\/api\/transactions\/count$/, () => ({ total: store.transactions.length, recurringTemplates: store.templates.length })],
  ['get', /^\/api\/transactions\/quick-chips$/, quickChips],
  ['get', /^\/api\/transactions\/calendar$/, (_, __, query) => calendar(query)],
  ['get', /^\/api\/transactions\/summary$/, (_, __, query) => summary(query)],
  ['put', /^\/api\/transactions\/(\w+)$/, ([id], body) => updateTransaction(id, body)],
  ['delete', /^\/api\/transactions\/(\w+)$/, ([id]) => deleteTransaction(id)],
  ['post', /^\/api\/transactions\/(\w+)\/attachments$/, ([id], body) => attach(id, body)],
  ['get', /^\/api\/transactions\/(\w+)\/attachments\/(\w+)$/, ([, fileId]) => store.files.get(fileId)],
  ['delete', /^\/api\/transactions\/(\w+)\/attachments\/(\w+)$/, ([id, fileId]) => {
    const row = find(store.transactions, id);
    row.attachments = row.attachments.filter((file: store.Row) => file.fileId !== fileId);
  }],
  ['get', /^\/api\/recurring-templates\/fixed-expenses$/, fixedExpenses],
  ['post', /^\/api\/recurring-templates\/with-transactions$/, (_, body) => ({ template: store.addTemplate(body), transactions: [] })],
  ['get', /^\/api\/recurring-templates\/(\w+)$/, ([id]) => find(store.templates, id)],
  ['put', /^\/api\/recurring-templates\/(\w+)\/split$/, ([id], body) => ({ newTemplate: store.splitTemplate(find(store.templates, id), body) })],
  ['post', /^\/api\/recurring-templates\/(\w+)\/materialize$/, ([id], body) => store.saveOccurrence(find(store.templates, id), body)],
  ['post', /^\/api\/recurring-templates\/(\w+)\/skip$/, ([id], { occurrenceDate }) => skipMonth(id, occurrenceDate.slice(0, 7))],
  ['post', /^\/api\/recurring-templates\/(\w+)\/deactivate-from$/, ([id], body) => stopFrom(id, body)],
  ['post', /^\/api\/recurring-templates\/(\w+)\/cancel$/, ([id]) => Object.assign(find(store.templates, id), { cancelledAt: new Date(), endDate: today().toDate() })],
  ['patch', /^\/api\/recurring-templates\/(\w+)\/details$/, ([id], body) => Object.assign(find(store.templates, id), body)],
  ['put', /^\/api\/recurring-templates\/(\w+)\/details$/, ([id], body) => Object.assign(find(store.templates, id), body)],
];

const failure = new URLSearchParams(window.location.search).get('fail') === '1';

const answer = (method: string, url: string, rawBody: unknown) => {
  const { pathname, searchParams } = new URL(url, 'https://sample.invalid');
  const body = typeof rawBody === 'string' && rawBody ? JSON.parse(rawBody) : rawBody;

  if (failure && method === 'post' && /transactions$/.test(pathname)) {
    throw new SampleError(500, 'Failing on purpose (?fail=1)');
  }

  for (const [routeMethod, path, handler] of routes) {
    const match = routeMethod === method && path.exec(pathname);

    if (match) {
      return handler(match.slice(1), body, searchParams);
    }
  }

  const fixed = (data.fixed as Record<string, unknown>)[pathname];

  if (method === 'get' && fixed === undefined) {
    throw new SampleError(404, `No sample data for ${pathname}`);
  }

  return fixed ?? {};
};

export const sampleAdapter: AxiosAdapter = async config => {
  await new Promise(resolve => setTimeout(resolve, 350));
  const respond = (status: number, payload: unknown): AxiosResponse => ({ data: payload, status, statusText: '', headers: {}, config });

  try {
    const result = answer(config.method ?? 'get', config.url ?? '', config.data);
    const payload = config.responseType === 'blob' ? result : { success: true, data: JSON.parse(JSON.stringify(result ?? null)) };

    return respond(200, payload);
  } catch (error) {
    const status = error instanceof SampleError ? error.status : 500;
    console.error('[sample data]', config.method, config.url, error);
    throw new AxiosError((error as Error).message, undefined, config, null, respond(status, { success: false, error: (error as Error).message }));
  }
};

// A delete sent while the page closes goes through fetch, not axios.
export const answerFetch = (url: string, init?: RequestInit) =>
  answer((init?.method ?? 'GET').toLowerCase(), url, init?.body);

