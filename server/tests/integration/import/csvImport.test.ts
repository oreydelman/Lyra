import request from 'supertest';
import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';

import app from '../../../src/app';
import Transaction from '../../../src/models/Transaction';
import User from '../../../src/models/User';
import { bearer, signTestToken } from '../../helpers/tokens';
import { asUser } from '../helpers/api';
import {
  addMember,
  createPaymentMethod,
  createUser,
  createWorld,
  World,
} from '../helpers/factories';

const uploadPreview = (
  userId: string,
  content: Buffer | string,
  mimetype = 'text/csv',
  filename = 'statement.csv'
) =>
  request(app)
    .post('/api/import/preview')
    .set('Authorization', bearer(signTestToken({ userId })))
    .attach('file', Buffer.from(content), { filename, contentType: mimetype });

const importBody = (world: World, rows: object[], overrides: Record<string, unknown> = {}) => ({
  accountId: world.accountId,
  paymentMethodId: world.bankId,
  rows,
  ...overrides,
});

const importRows = (world: World, rows: object[], overrides: Record<string, unknown> = {}) =>
  asUser(world.id).post('/api/import/transactions', importBody(world, rows, overrides));

describe('previewing a file', () => {
  it('parses a Hebrew credit-card statement', async () => {
    const world = await createWorld();
    const res = await uploadPreview(
      world.id,
      'תאריך עסקה,שם בית עסק,סכום חיוב\n03/11/2026,סופר פארם,120.50\n05/11/2026,קפה,18'
    );

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      rowCount: 2,
      format: 'credit-card',
      dateRange: { from: '2026-11-03', to: '2026-11-05' },
    });
    expect(res.body.data.rows[0]).toMatchObject({ name: 'סופר פארם', amount: 120.5 });
  });

  it('reports unparseable rows as a warning and still returns the good ones', async () => {
    const world = await createWorld();
    const res = await uploadPreview(
      world.id,
      'Date,Description,Amount\n03/11/2026,Good,10\nnot a date,Bad,5'
    );

    expect(res.body.data.rowCount).toBe(1);
    expect(res.body.data.warnings).toContain('Could not parse 1 row(s).');
  });

  it('says so when a file has a header but no data rows', async () => {
    const world = await createWorld();
    const res = await uploadPreview(world.id, 'Date,Description,Amount');

    expect(res.status).toBe(200);
    expect(res.body.data.rowCount).toBe(0);
    expect(res.body.data.warnings).toContain('No valid rows found after parsing.');
  });

  it('rejects a request without a file with 400', async () => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/import/preview');

    expect(res.status).toBe(400);
  });

  it('rejects an unsupported file type with 400', async () => {
    const world = await createWorld();
    const res = await uploadPreview(world.id, '%PDF-1.4', 'application/pdf', 'statement.pdf');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Unsupported file type');
  });

  it.each([
    ['application/vnd.ms-excel', 'statement.csv'],
    ['application/octet-stream', 'statement.csv'],
    ['text/comma-separated-values', 'statement.csv'],
    ['application/vnd.ms-excel', 'STATEMENT.CSV'],
  ])('reads a csv the browser labels as %s (%s)', async (mimetype, filename) => {
    const world = await createWorld();
    const res = await uploadPreview(
      world.id,
      'Date,Description,Amount\n03/11/2026,Shop,10',
      mimetype,
      filename
    );

    expect(res.status).toBe(200);
    expect(res.body.data.rows).toMatchObject([{ name: 'Shop', amount: 10 }]);
  });

  it('reads an xlsx the browser could not label', async () => {
    const world = await createWorld();
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([
        ['Date', 'Description', 'Amount'],
        ['03/11/2026', 'Shop', 10],
      ])
    );
    const content = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    const res = await uploadPreview(
      world.id,
      content,
      'application/octet-stream',
      'statement.xlsx'
    );

    expect(res.status).toBe(200);
    expect(res.body.data.rows).toMatchObject([{ name: 'Shop', amount: 10 }]);
  });

  it('still rejects an old xls file, which can carry the same label as a csv', async () => {
    const world = await createWorld();
    const res = await uploadPreview(
      world.id,
      'old excel',
      'application/vnd.ms-excel',
      'statement.xls'
    );

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Unsupported file type');
  });

  it('rejects a file with no recognisable columns with 400', async () => {
    const world = await createWorld();
    const res = await uploadPreview(world.id, 'foo,bar,baz\n1,2,3');

    expect(res.status).toBe(400);
  });

  it('rejects a file over 5MB with 400', async () => {
    const world = await createWorld();
    const res = await uploadPreview(world.id, Buffer.alloc(5 * 1024 * 1024 + 1, 'a'));

    expect(res.status).toBe(400);
  });
});

describe('importing rows', () => {
  it('turns positive amounts into expenses and negative ones into income, in whole agorot', async () => {
    const world = await createWorld();
    const res = await importRows(world, [
      { date: '2026-11-03', name: 'Cafe', amount: 0.1 + 0.2 },
      { date: '2026-11-04', name: 'Refund', amount: -45.9 },
    ]);
    const rows = await Transaction.find({ workspaceId: world.workspaceId }).sort({ date: 1 }).lean();

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ inserted: 2, skipped: 0, failed: 0 });
    expect(rows.map(r => [r.type, r.amount, r.source])).toEqual([
      ['Expense', 30, 'csv'],
      ['Income', 4590, 'csv'],
    ]);
  });

  it('shares one batch id across the rows and records the card used', async () => {
    const world = await createWorld();

    await importRows(world, [
      { date: '2026-11-03', name: 'A', amount: 1 },
      { date: '2026-11-04', name: 'B', amount: 2 },
    ]);

    const rows = await Transaction.find({ workspaceId: world.workspaceId }).lean();

    expect(new Set(rows.map(r => r.importBatchId?.toString())).size).toBe(1);
    expect(rows.every(r => r.paymentMethod?.toString() === world.bankId)).toBe(true);
  });

  it('truncates names to the 50 characters the model allows', async () => {
    const world = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'x'.repeat(80), amount: 1 }]);

    const row = await Transaction.findOne({ workspaceId: world.workspaceId }).lean();

    expect(row?.name).toHaveLength(50);
  });

  it('skips rows outside the date filter, boundaries included', async () => {
    const world = await createWorld();
    const res = await importRows(
      world,
      [
        { date: '2026-10-31', name: 'Before', amount: 1 },
        { date: '2026-11-01', name: 'First', amount: 1 },
        { date: '2026-11-30', name: 'Last', amount: 1 },
        { date: '2026-12-01', name: 'After', amount: 1 },
      ],
      { dateFilter: { from: '2026-11-01', to: '2026-11-30' } }
    );

    expect(res.body.data).toEqual({ inserted: 2, skipped: 2, failed: 0 });
  });

  it('inserts nothing and says why when every row is filtered out', async () => {
    const world = await createWorld();
    const res = await importRows(world, [{ date: '2026-01-01', name: 'Old', amount: 1 }], {
      dateFilter: { from: '2026-11-01', to: '2026-11-30' },
    });

    expect(res.body.data).toEqual({ inserted: 0, skipped: 1, failed: 0 });
  });

  it('uses a per-row payment method over the default one', async () => {
    const world = await createWorld();
    const cash = await createPaymentMethod(
      { userId: world.id, workspaceId: world.workspaceId },
      { type: 'Cash' }
    );

    await importRows(world, [{ date: '2026-11-03', name: 'Kiosk', amount: 5, paymentMethodId: cash }]);

    const row = await Transaction.findOne({ workspaceId: world.workspaceId }).lean();

    expect(row?.paymentMethod?.toString()).toBe(cash);
  });

  it('reports a row that could not be stored as failed', async () => {
    const world = await createWorld();
    const res = await importRows(world, [
      { date: '2026-11-03', name: 'Good', amount: 10 },
      { date: 'garbage', name: 'Bad date', amount: 10 },
    ]);

    expect(res.body.data).toEqual({ inserted: 1, skipped: 0, failed: 1 });
  });

  it.each([
    ['no rows', { rows: [] }],
    ['a row without a date', { rows: [{ date: '', name: 'x', amount: 1 }] }],
    ['a string amount', { rows: [{ date: '2026-11-03', name: 'x', amount: '5' }] }],
    ['a malformed account id', { accountId: 'abc' }],
    ['a missing payment method', { paymentMethodId: undefined }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const world = await createWorld();
    const res = await asUser(world.id).post('/api/import/transactions', {
      ...importBody(world, [{ date: '2026-11-03', name: 'x', amount: 1 }]),
      ...overrides,
    });

    expect(res.status).toBe(400);
  });

  it('answers 404 for an account or card of another workspace and stores nothing', async () => {
    const world = await createWorld();
    const stranger = await createWorld();
    const rows = [{ date: '2026-11-03', name: 'x', amount: 1 }];

    expect((await importRows(world, rows, { accountId: stranger.accountId })).status).toBe(404);
    expect((await importRows(world, rows, { paymentMethodId: stranger.bankId })).status).toBe(404);
    expect(await Transaction.countDocuments({ workspaceId: world.workspaceId })).toBe(0);
  });
});

describe('duplicate detection', () => {
  const check = (world: World, rows: object[], accountId = world.accountId) =>
    asUser(world.id).post('/api/import/check-duplicates', { accountId, rows });

  it('flags rows already imported, by position', async () => {
    const world = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'Cafe', amount: 12.5 }]);

    const res = await check(world, [
      { date: '2026-11-01', amount: 99 },
      { date: '2026-11-03', amount: 12.5 },
    ]);

    expect(res.body.data).toEqual({ duplicateRowIndices: [1] });
  });

  it('recognises a manually entered transaction as the same payment', async () => {
    const world = await createWorld();

    await asUser(world.id).post('/api/transactions', {
      type: 'Expense',
      name: 'Cafe',
      amount: 12.5,
      date: '2026-11-03',
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
    });

    const res = await check(world, [{ date: '2026-11-03', amount: 12.5 }]);

    expect(res.body.data.duplicateRowIndices).toEqual([0]);
  });

  it('tells a refund apart from a purchase of the same amount', async () => {
    const world = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'Cafe', amount: 12.5 }]);

    const res = await check(world, [{ date: '2026-11-03', amount: -12.5 }]);

    expect(res.body.data.duplicateRowIndices).toEqual([]);
  });

  it('does not mix up two accounts', async () => {
    const world = await createWorld();
    const other = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'Cafe', amount: 12.5 }]);

    const res = await check(other, [{ date: '2026-11-03', amount: 12.5 }]);

    expect(res.body.data.duplicateRowIndices).toEqual([]);
  });

  it('keeps float noise out of the comparison', async () => {
    const world = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'X', amount: 0.3 }]);

    const res = await check(world, [{ date: '2026-11-03', amount: 0.1 + 0.2 }]);

    expect(res.body.data.duplicateRowIndices).toEqual([0]);
  });

  it('ignores the time part of the row date', async () => {
    const world = await createWorld();

    await importRows(world, [{ date: '2026-11-03', name: 'X', amount: 5 }]);

    const res = await check(world, [{ date: '2026-11-03T21:30:00.000Z', amount: 5 }]);

    expect(res.body.data.duplicateRowIndices).toEqual([0]);
  });

  it('flags rows a partner in the same workspace already imported', async () => {
    const world = await createWorld();
    const partner = await createUser();

    await addMember(world.workspaceId, partner.id, 'member');
    await User.findByIdAndUpdate(partner.id, { activeWorkspaceId: world.workspaceId });
    await importRows(world, [{ date: '2026-11-03', name: 'Cafe', amount: 12.5 }]);

    const res = await asUser(partner.id).post('/api/import/check-duplicates', {
      accountId: world.accountId,
      rows: [{ date: '2026-11-03', amount: 12.5 }],
    });

    expect(res.body.data.duplicateRowIndices).toEqual([0]);
  });

  it('rejects an empty row list and a malformed account id with 400', async () => {
    const world = await createWorld();

    expect((await check(world, [])).status).toBe(400);
    expect((await check(world, [{ date: '2026-11-03', amount: 1 }], 'abc')).status).toBe(400);
  });
});
