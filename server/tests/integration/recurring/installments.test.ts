import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { generatePendingTransactions } from '../../../src/services/recurringTemplateService';
import { asUser } from '../helpers/api';
import {
  countStoredFiles,
  createPremiumWorld,
  pdfBytes,
  uploadAttachment,
} from '../helpers/attachments';
import { World } from '../helpers/factories';

const MONTHS = ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04'];

interface Row {
  _id: string;
  date: string;
  amount: number;
  occurrenceMonth: string;
  isAwaitingApproval?: boolean;
  installment?: { number: number; count: number };
  attachments?: { name: string }[];
}

let world: World;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-24T09:00:00.000Z'));
  world = await createPremiumWorld();
});

afterEach(() => {
  vi.useRealTimers();
});

const create = async (overrides: Record<string, unknown> = {}): Promise<string> => {
  const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
    name: 'Sofa',
    type: 'Expense',
    amount: 400,
    frequency: 'Monthly',
    startDate: '2026-12-24',
    dayOfMonth: 24,
    installmentCount: 3,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
    ...overrides,
  });

  expect(res.status).toBe(201);

  return res.body.data.template._id;
};

const listRows = async (): Promise<Row[]> => {
  const pages = [];

  for (const month of MONTHS) {
    const res = await asUser(world.id).get(
      `/api/transactions?year=${month.slice(0, 4)}&month=${Number(month.slice(5))}&page=1&sort=asc`
    );
    pages.push(...res.body.data.data);
  }

  return pages;
};

const describeRows = async () =>
  (await listRows()).map(({ date, amount, installment }) =>
    [date.slice(0, 10), amount, installment && `${installment.number}/${installment.count}`]
      .filter(Boolean)
      .join(' ')
  );

const findRow = async (month: string) =>
  (await listRows()).find(({ occurrenceMonth }) => occurrenceMonth === month)!;

const editFrom = async (templateId: string, month: string, amount: number): Promise<string> => {
  const row = await findRow(month);
  const res = await asUser(world.id).put(`/api/recurring-templates/${templateId}/split`, {
    fromDate: row.date,
    occurrenceDate: `${month}-01`,
    type: 'Expense',
    name: 'Sofa',
    amount,
    accountId: world.accountId,
    categoryId: world.expenseCategoryId,
    paymentMethodId: world.bankId,
  });

  expect(res.status).toBe(200);

  return res.body.data.newTemplate._id;
};

const skip = (templateId: string, occurrenceDate: string) =>
  asUser(world.id).post(`/api/recurring-templates/${templateId}/skip`, { occurrenceDate });

const getFixedExpenses = async () =>
  (await asUser(world.id).get('/api/recurring-templates/fixed-expenses')).body.data;

describe('installments', () => {
  it('charges every month until the last payment and then stops', async () => {
    await create();

    expect(await describeRows()).toEqual([
      '2026-12-24 400 1/3',
      '2027-01-24 400 2/3',
      '2027-02-24 400 3/3',
    ]);
  });

  it('uses the last day of shorter months', async () => {
    await create({ startDate: '2027-01-31', dayOfMonth: 31 });

    expect(await describeRows()).toEqual([
      '2027-01-31 400 1/3',
      '2027-02-28 400 2/3',
      '2027-03-31 400 3/3',
    ]);
  });

  it('adds the past payments right away when the first one already happened', async () => {
    await create({ startDate: '2026-10-15', dayOfMonth: 15, installmentCount: 4 });

    expect((await listRows()).filter(row => !String(row._id).startsWith('virtual'))).toHaveLength(3);
    expect((await describeRows())[3]).toBe('2027-01-15 400 4/4');
  });

  it('keeps the end and the numbering through repeated "this and future" edits', async () => {
    const first = await create();
    const second = await editFrom(first, '2027-01', 450);

    expect(await describeRows()).toEqual([
      '2026-12-24 400 1/3',
      '2027-01-24 450 2/3',
      '2027-02-24 450 3/3',
    ]);

    await editFrom(second, '2027-02', 500);

    expect(await describeRows()).toEqual([
      '2026-12-24 400 1/3',
      '2027-01-24 450 2/3',
      '2027-02-24 500 3/3',
    ]);
  });

  it('leaves a gap, not new numbers, when an upcoming payment is deleted', async () => {
    const templateId = await create();

    expect((await skip(templateId, '2027-01-01')).status).toBe(200);
    expect(await describeRows()).toEqual(['2026-12-24 400 1/3', '2027-02-24 400 3/3']);
  });

  it('refuses to skip a payment that was already recorded', async () => {
    expect((await skip(await create(), '2026-12-01')).status).toBe(409);
  });

  it('does not bring back a deleted past payment after "this and future"', async () => {
    const templateId = await create({
      startDate: '2026-10-15',
      dayOfMonth: 15,
      installmentCount: 4,
    });
    const november = await findRow('2026-11');
    await asUser(world.id).delete(`/api/transactions/${november._id}`);
    await editFrom(templateId, '2026-10', 410);

    expect(await describeRows()).toEqual([
      '2026-10-15 410 1/4',
      '2026-12-15 410 3/4',
      '2027-01-15 410 4/4',
    ]);
  });

  it('counts only the payments left in the yearly total', async () => {
    await create();
    const { items, totals } = await getFixedExpenses();

    expect(totals).toEqual({ monthly: 400, yearly: 1200 });
    expect(items[0]).toMatchObject({ kind: 'regular', installment: { number: 1, count: 3 } });
  });

  it.each([1, 121, 2.5])('rejects %s payments', async installmentCount => {
    const res = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
      type: 'Expense',
      name: 'Sofa',
      amount: 400,
      frequency: 'Monthly',
      startDate: '2026-12-24',
      dayOfMonth: 24,
      installmentCount,
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      paymentMethodId: world.bankId,
    });

    expect(res.status).toBe(400);
  });
});

describe('a series that ends', () => {
  it('still ends on the same date after "this and future"', async () => {
    const templateId = await create({
      installmentCount: undefined,
      startDate: '2026-11-24',
      endDate: '2027-02-28',
    });
    await editFrom(templateId, '2027-01', 450);

    expect(await describeRows()).toEqual([
      '2026-11-24 400',
      '2026-12-24 400',
      '2027-01-24 450',
      '2027-02-24 450',
    ]);
  });

  it('does not charge in its last month when it ends before the charge day', async () => {
    await create({ installmentCount: undefined, endDate: '2027-02-10' });

    expect(await describeRows()).toEqual(['2026-12-24 400', '2027-01-24 400']);
  });
});

describe('files on a recurring transaction', () => {
  const filesByMonth = async () =>
    Object.fromEntries(
      (await listRows())
        .filter(({ attachments }) => attachments?.length)
        .map(({ occurrenceMonth, attachments }) => [occurrenceMonth, attachments![0].name])
    );

  const attach = async (transactionId: string, filename: string) => {
    const res = await uploadAttachment(world.id, transactionId, pdfBytes(), { filename });

    expect(res.status).toBe(201);
  };

  const saveOccurrence = async (templateId: string, body: Record<string, unknown>) => {
    const res = await asUser(world.id).post(
      `/api/recurring-templates/${templateId}/materialize`,
      body
    );

    return res.body.data._id as string;
  };

  const bill = { name: 'Electricity', kind: 'bill', installmentCount: undefined, amount: 300 };

  it('stay with their own month through "this and future"', async () => {
    const templateId = await create({
      startDate: '2026-10-15',
      dayOfMonth: 15,
      installmentCount: 4,
    });
    await attach((await findRow('2026-10'))._id, 'october.pdf');
    await attach((await findRow('2026-12'))._id, 'december.pdf');
    const storedFiles = countStoredFiles();

    await editFrom(templateId, '2026-10', 410);

    expect(await filesByMonth()).toEqual({ '2026-10': 'october.pdf', '2026-12': 'december.pdf' });
    expect(countStoredFiles()).toBe(storedFiles);
  });

  it('can be added to a bill due today without approving it', async () => {
    const templateId = await create(bill);
    const id = await saveOccurrence(templateId, { occurrenceDate: '2026-12-24' });
    await attach(id, 'bill.pdf');

    expect(await findRow('2026-12')).toMatchObject({ amount: 300, isAwaitingApproval: true });

    const pending = (await asUser(world.id).get('/api/bills/pending')).body.data;

    expect(pending[0].attachments[0].name).toBe('bill.pdf');
  });

  it('can be added to an upcoming bill, which still asks for approval on its day', async () => {
    const templateId = await create(bill);
    const id = await saveOccurrence(templateId, { occurrenceDate: '2027-01-24', amount: 300 });
    await attach(id, 'january.pdf');

    expect((await findRow('2027-01')).isAwaitingApproval).toBeFalsy();

    await generatePendingTransactions(world.id, new Date('2027-01-24T05:00:00.000Z'));

    expect(await findRow('2027-01')).toMatchObject({ isAwaitingApproval: true });
    expect(await filesByMonth()).toEqual({ '2027-01': 'january.pdf' });
  });

  it('do not ask again about an upcoming bill whose real amount was already entered', async () => {
    const templateId = await create(bill);
    await saveOccurrence(templateId, { occurrenceDate: '2027-01-24', amount: 321 });
    await generatePendingTransactions(world.id, new Date('2027-01-24T05:00:00.000Z'));

    expect((await findRow('2027-01')).isAwaitingApproval).toBeFalsy();
  });
});
