import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';

import { runRecurringTransactionsJob } from '../../../src/jobs/recurringTransactionsJob';
import Category from '../../../src/models/Category';
import MerchantRule from '../../../src/models/MerchantRule';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import Transaction from '../../../src/models/Transaction';
import { asUser } from '../helpers/api';
import { createCategory, createWorld, World } from '../helpers/factories';
import { callTool } from '../helpers/mcp';
import {
  categoryOf,
  connectApp,
  monthsFromNow,
  preview,
  previewAndSave,
  projectedId,
  save,
  seedExpense,
  seedSeries,
  seedSeriesPayment,
  seriesCategoryOf,
  undo,
} from '../helpers/mcpEditing';

const setUp = async () => {
  const world = await createWorld();
  const scope = { userId: world.id, workspaceId: world.workspaceId };
  const target = await createCategory(scope, 'Expense', 'Dates');
  const { token } = await connectApp(world);

  return { world, scope, target, token };
};

const setUpSeries = async (fields: Record<string, unknown> = {}) => {
  const base = await setUp();
  const seriesId = await seedSeries(base.world, fields);
  const saved = [];

  for (const offset of [-2, -1, 0]) {
    saved.push(await seedSeriesPayment(base.world, seriesId, offset));
  }

  return { ...base, seriesId, saved };
};

const textOf = (result: { content: { text: string }[] }) => result.content[0].text;

// What the nightly job does when the next payment is due.
const letNextPaymentCome = async (seriesId: string) => {
  await RecurringTemplate.updateOne(
    { _id: seriesId },
    { $set: { lastGeneratedDate: monthsFromNow(-1) } },
    { timestamps: false }
  );
  await Transaction.deleteMany({ templateId: seriesId, date: { $gte: monthsFromNow(0) } });
  await runRecurringTransactionsJob();
};

describe('recurring expenses and installments', () => {
  it.each([{}, { installmentsTotal: 6, installmentsCount: 6 }])(
    'moves one saved payment and leaves the series and the others with %o',
    async fields => {
      const { world, target, token, seriesId, saved } = await setUpSeries(fields);

      await previewAndSave(token, [{ transactionId: saved[1], category: target }]);

      expect(await categoryOf(saved[1])).toBe(target);
      expect(await categoryOf(saved[0])).toBe(world.expenseCategoryId);
      expect(await seriesCategoryOf(seriesId)).toBe(world.expenseCategoryId);
    }
  );

  it('refuses a projected payment alone, and says how to change the coming ones', async () => {
    const { target, token, seriesId } = await setUpSeries();

    const result = await preview(token, [
      { transactionId: projectedId(seriesId, 1), category: target },
    ]);

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('includeFuturePayments');
  });

  it('gives search ids that the preview takes, and marks what is projected', async () => {
    const { target, token, seriesId } = await setUpSeries();
    const from = monthsFromNow(1).toISOString().slice(0, 8);

    const found = await callTool(token, 'searchTransactions', {
      from: `${from}01`,
      to: `${from}28`,
    });
    const [row] = found.structuredContent.transactions;
    const result = await preview(token, [
      { transactionId: row.id, category: target, includeFuturePayments: true },
    ]);

    expect(row).toMatchObject({
      id: projectedId(seriesId, 1),
      isProjected: true,
      canChangeCategory: true,
    });
    expect(result.structuredContent.changes).toMatchObject([
      { to: 'Dates', appliesTo: 'every payment not saved yet' },
    ]);
  });

  it('changes the coming payments and keeps the saved ones, also after the nightly job', async () => {
    const { world, target, token, seriesId, saved } = await setUpSeries();

    await previewAndSave(token, [
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
    ]);
    expect(await Promise.all(saved.map(categoryOf))).toEqual(
      saved.map(() => world.expenseCategoryId)
    );
    await letNextPaymentCome(seriesId);

    const latest = await Transaction.findOne({ templateId: seriesId }).sort({ date: -1 }).lean();
    expect(String(latest?.category)).toBe(
      new Date().getDate() >= 5 ? target : world.expenseCategoryId
    );
    expect(await seriesCategoryOf(seriesId)).toBe(target);
  });

  it('counts a saved payment with its coming ones as two, and a series picked twice as one', async () => {
    const { target, token, seriesId, saved } = await setUpSeries();

    const withPayment = await preview(token, [
      { transactionId: saved[2], category: target, includeFuturePayments: true },
    ]);
    const twice = await preview(token, [
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
      { transactionId: projectedId(seriesId, 2), category: target, includeFuturePayments: true },
    ]);

    expect(withPayment.structuredContent.changeCount).toBe(2);
    expect(twice.structuredContent.changeCount).toBe(1);
  });

  it('refuses one series sent to two categories', async () => {
    const { world, target, token, seriesId } = await setUpSeries();
    const other = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense',
      'Other'
    );

    const result = await preview(token, [
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
      { transactionId: projectedId(seriesId, 2), category: other, includeFuturePayments: true },
    ]);

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('One series has one category');
  });

  it('refuses the coming payments of what has none', async () => {
    const { world, target, token, seriesId, saved } = await setUpSeries();
    const single = await seedExpense(world);
    await RecurringTemplate.updateOne({ _id: seriesId }, { $set: { isActive: false } });

    for (const transactionId of [single, saved[0], projectedId(seriesId, 1)]) {
      const result = await preview(token, [
        { transactionId, category: target, includeFuturePayments: true },
      ]);

      expect(result.isError, transactionId).toBe(true);
    }
  });

  it('saves nothing when the series was edited after the preview', async () => {
    const { world, target, token, seriesId } = await setUpSeries();
    const single = await seedExpense(world);
    const { structuredContent } = await preview(token, [
      { transactionId: single, category: target },
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
    ]);
    await RecurringTemplate.updateOne({ _id: seriesId }, { $set: { amount: 7000 } });

    expect((await save(token, structuredContent.previewId)).isError).toBe(true);
    expect(await categoryOf(single)).toBe(world.expenseCategoryId);
    expect(await seriesCategoryOf(seriesId)).toBe(world.expenseCategoryId);
  });

  it('refuses a payment saved between the search and the preview, by its old id', async () => {
    const { world, target, token, seriesId } = await setUpSeries();
    await seedSeriesPayment(world, seriesId, 1);

    const result = await preview(token, [
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
    ]);

    expect(result.isError).toBe(true);
    expect(textOf(result)).toContain('search again');
  });

  it('puts back the series and the payments saved from it since, but not one moved by hand', async () => {
    const { world, scope, target, token, seriesId } = await setUpSeries();
    const byHand = await createCategory(scope, 'Expense', 'By hand');
    const batch = await previewAndSave(token, [
      { transactionId: projectedId(seriesId, 1), category: target, includeFuturePayments: true },
    ]);
    const generated = await seedSeriesPayment(world, seriesId, 1, { category: target });
    const moved = await seedSeriesPayment(world, seriesId, 2, { category: byHand });

    const result = await undo(token, batch);

    expect(result.structuredContent).toMatchObject({ restoredCount: 1, skipped: [] });
    expect(await seriesCategoryOf(seriesId)).toBe(world.expenseCategoryId);
    expect(await categoryOf(generated)).toBe(world.expenseCategoryId);
    expect(await categoryOf(moved)).toBe(byHand);
  });

  it('says that a payment was rebuilt after "this and all following" in Lyra', async () => {
    const { world, target, token, seriesId, saved } = await setUpSeries();
    const batch = await previewAndSave(token, [{ transactionId: saved[2], category: target }]);
    const splitDate = monthsFromNow(0).toISOString().slice(0, 10);

    const split = await asUser(world.id).put(`/api/recurring-templates/${seriesId}/split`, {
      fromDate: splitDate,
      type: 'Expense',
      name: 'Netflix new',
      amount: 60,
      frequency: 'Monthly',
      dayOfMonth: 5,
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      paymentMethodId: world.bankId,
    });
    expect(split.status, JSON.stringify(split.body)).toBeLessThan(300);

    const { skipped } = (await undo(token, batch)).structuredContent;

    expect(skipped).toHaveLength(1);
    expect(skipped[0].reason).toContain('rebuilt');
  });
});

describe('undo', () => {
  it('restores what it can and says why the rest stayed', async () => {
    const { world, scope, target, token } = await setUp();
    const gone = await createCategory(scope, 'Expense', 'Gone');
    const other = await createCategory(scope, 'Expense', 'Other');
    const seed = (name: string, category = world.expenseCategoryId) =>
      seedExpense(world, { name }, category);
    const ids = {
      fine: await seed('fine'),
      edited: await seed('edited'),
      moved: await seed('moved'),
      deleted: await seed('deleted'),
      orphan: await seed('orphan', gone),
      uncategorized: await seedExpense(world, { name: 'uncategorized', category: undefined }),
    };
    const batch = await previewAndSave(
      token,
      Object.values(ids).map(transactionId => ({ transactionId, category: target }))
    );
    await Transaction.updateOne({ _id: ids.edited }, { $set: { note: 'still mine', amount: 9 } });
    await Transaction.updateOne({ _id: ids.moved }, { $set: { category: other } });
    await Transaction.deleteOne({ _id: ids.deleted });
    await Category.deleteOne({ _id: gone });

    const first = (await undo(token, batch)).structuredContent;
    const again = (await undo(token, batch)).structuredContent;

    expect(first.restoredCount).toBe(3);
    expect(
      first.skipped.map(({ name, reason }: { name: string; reason: string }) => [name, reason])
    ).toEqual([
      ['moved', 'its category was changed again since'],
      ['deleted', 'it was deleted'],
      ['orphan', 'its old category was deleted'],
    ]);
    expect(again).toMatchObject({ restoredCount: 3, skipped: first.skipped });
    expect(again.note).toContain('already undone');
    expect(await categoryOf(ids.edited)).toBe(world.expenseCategoryId);
    expect(await Transaction.findById(ids.edited).lean()).toMatchObject({
      note: 'still mine',
      amount: 9,
    });
    expect(await categoryOf(ids.uncategorized)).toBeNull();
    expect(await categoryOf(ids.moved)).toBe(other);
    expect(await categoryOf(ids.orphan)).toBe(target);
  });

  it('does not touch a second batch on the same expense', async () => {
    const { world, scope, target, token } = await setUp();
    const other = await createCategory(scope, 'Expense', 'Other');
    const id = await seedExpense(world);
    const first = await previewAndSave(token, [{ transactionId: id, category: target }]);
    const second = await previewAndSave(token, [{ transactionId: id, category: other }]);

    expect((await undo(token, first)).structuredContent.restoredCount).toBe(0);
    expect(await categoryOf(id)).toBe(other);
    expect((await undo(token, second)).structuredContent.restoredCount).toBe(1);
    expect(await categoryOf(id)).toBe(target);
  });
});

describe('what stays as it was', () => {
  const totalsOf = async (world: World) => {
    const month = '?month=12&year=2026';
    const [summary, balance, list] = await Promise.all([
      asUser(world.id).get(`/api/transactions/summary${month}`),
      asUser(world.id).get('/api/accounts'),
      asUser(world.id).get(`/api/transactions${month}`),
    ]);

    return { summary: summary.body.data, accounts: balance.body.data, rows: list.body.data };
  };

  it('keeps balances, month totals and waiting items, and learns no rule', async () => {
    const { world, target, token } = await setUp();
    const waiting = await seedExpense(world, {
      name: 'Waiting',
      source: 'google_pay',
      sourceMerchant: 'Shop',
      isAwaitingApproval: true,
      reviewedAt: null,
    });
    const regular = await seedExpense(world, { sourceMerchant: 'Shop' });
    // The first read brings the stored balance up to date.
    await totalsOf(world);
    const before = await totalsOf(world);
    const reviewBefore = (await asUser(world.id).get('/api/transactions/review-count')).body.data;

    await previewAndSave(token, [
      { transactionId: waiting, category: target },
      { transactionId: regular, category: target },
    ]);
    const after = await totalsOf(world);
    const stripCategories = (value: unknown) =>
      JSON.stringify(value, (key, field) => (/categor|updatedAt/i.test(key) ? undefined : field));

    expect(before.summary).toBeDefined();
    expect(stripCategories(after)).toBe(stripCategories(before));
    expect((await asUser(world.id).get('/api/transactions/review-count')).body.data).toEqual(
      reviewBefore
    );
    expect(await Transaction.findById(waiting).lean()).toMatchObject({
      isAwaitingApproval: true,
      reviewedAt: null,
    });
    expect(await MerchantRule.countDocuments({ userId: new Types.ObjectId(world.id) })).toBe(0);
  });

  it('moves the money between categories in what the assistant reads next', async () => {
    const { world, target, token } = await setUp();
    const id = await seedExpense(world);
    const spentIn = async () => {
      const { structuredContent } = await callTool(token, 'searchTransactions', {
        month: '2026-12',
        categories: ['Dates'],
      });

      return structuredContent.totals;
    };
    const before = await spentIn();
    const batch = await previewAndSave(token, [{ transactionId: id, category: target }]);
    const after = await spentIn();
    await undo(token, batch);

    expect(after).not.toEqual(before);
    expect(await spentIn()).toEqual(before);
  });
});
