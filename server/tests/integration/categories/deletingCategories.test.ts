import { Types } from 'mongoose';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Category from '../../../src/models/Category';
import MerchantRule from '../../../src/models/MerchantRule';
import RecurringTemplate from '../../../src/models/RecurringTemplate';
import * as merchantRuleRepository from '../../../src/repositories/merchantRuleRepository';
import { asUser } from '../helpers/api';
import { createWorld, World } from '../helpers/factories';
import {
  addCategory,
  countExpenses,
  createUmbrella,
  readBudgets,
  readCategory,
  rememberShop,
  setBudget,
  spend,
} from '../helpers/subCategories';

let world: World;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-20T09:00:00.000Z'));
  world = await createWorld();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const remove = (id: string, query = '') =>
  asUser(world.id).delete(`/api/categories/${id}${query ? `?${query}` : ''}`);

const addRecurring = (categoryId: string) =>
  RecurringTemplate.create({
    userId: new Types.ObjectId(world.id),
    workspaceId: new Types.ObjectId(world.workspaceId),
    frequency: 'Monthly',
    dayOfMonth: 1,
    startDate: new Date('2027-01-01'),
    name: 'Netflix',
    type: 'Expense',
    amount: 5000,
    category: new Types.ObjectId(categoryId),
    account: new Types.ObjectId(world.accountId),
  });

const countRecurring = (categoryId: string) =>
  RecurringTemplate.countDocuments({ category: new Types.ObjectId(categoryId) });

const countRules = (categoryId: string) =>
  MerchantRule.countDocuments({ categoryId: new Types.ObjectId(categoryId) });

describe('deleting a sub', () => {
  it('moves everything it holds to the umbrella', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    await spend(world, subIds[0], 100);
    await spend(world, subIds[0], 50, '2025-05-05');
    await addRecurring(subIds[0]);
    await rememberShop(world, 'hummus', subIds[0]);

    expect((await remove(subIds[0], `moveTo=${id}`)).status).toBe(200);
    expect(await readCategory(subIds[0])).toBeNull();
    expect([await countExpenses(id), await countRecurring(id), await countRules(id)]).toEqual([
      2, 1, 1,
    ]);
  });

  it('drops its budget from this month on and keeps past months whole', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    await setBudget(world, subIds[0], 700, { month: 11 });
    await setBudget(world, subIds[0], 800);
    await setBudget(world, subIds[0], 900, { year: 2027, month: 1 });
    await setBudget(world, subIds[1], 500);

    await remove(subIds[0], `moveTo=${id}`);

    expect(await readBudgets(id)).toEqual(['2026-11: 700']);
    expect(await readBudgets(subIds[0])).toEqual([]);
    expect(await readBudgets(subIds[1])).toEqual(['2026-12: 500']);
  });

  it('answers an older app, which cannot say what will happen, with the refusal it knows', async () => {
    const { subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    await spend(world, subIds[0], 100);

    expect((await remove(subIds[0])).body.error).toBe('CATEGORY_HAS_TRANSACTIONS');
    expect((await remove(subIds[0], `moveTo=${subIds[1]}`)).status).toBe(400);
    expect((await remove(subIds[1])).status).toBe(200);
  });

  it('changes nothing when it fails halfway', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, subIds[0], 100);
    await addRecurring(subIds[0]);
    await setBudget(world, subIds[0], 800);
    vi.spyOn(merchantRuleRepository, 'reassignCategory').mockImplementation((() => {
      throw new Error('connection lost');
    }) as never);

    expect((await remove(subIds[0], `moveTo=${id}`)).status).toBe(500);
    expect(await countExpenses(subIds[0])).toBe(1);
    expect(await countRecurring(subIds[0])).toBe(1);
    expect(await readBudgets(subIds[0])).toEqual(['2026-12: 800']);
    expect(await readCategory(subIds[0])).toBeTruthy();
  });
});

describe('deleting an umbrella', () => {
  it('needs the subs to be freed on purpose and a place for its own expenses', async () => {
    const { id } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, id, 90);

    expect((await remove(id)).body.error).toBe('CATEGORY_HAS_SUBS');
    expect((await remove(id, 'freeSubs=true')).body.error).toBe('CATEGORY_NEEDS_DESTINATION');
    expect((await remove(id, `freeSubs=true&moveTo=${id}`)).body.error).toBe('INVALID_DESTINATION');
    expect(
      (await remove(id, `freeSubs=true&moveTo=${world.incomeCategoryId}`)).body.error
    ).toBe('INVALID_DESTINATION');
    expect(await readCategory(id)).toBeTruthy();
  });

  it('frees the subs with all they hold and moves its own expenses where asked', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    await spend(world, id, 90);
    await spend(world, subIds[0], 100);
    await setBudget(world, subIds[0], 800);
    await addRecurring(id);
    await rememberShop(world, 'pharmacy', id);

    expect((await remove(id, `freeSubs=true&moveTo=${subIds[1]}`)).status).toBe(200);
    expect(await readCategory(id)).toBeNull();
    expect((await readCategory(subIds[0]))?.parentId).toBeUndefined();
    expect(await countExpenses(subIds[0])).toBe(1);
    expect(await readBudgets(subIds[0])).toEqual(['2026-12: 800']);
    expect([
      await countExpenses(subIds[1]),
      await countRecurring(subIds[1]),
      await countRules(subIds[1]),
    ]).toEqual([1, 1, 1]);
  });

  it('can send its own expenses to a category outside the umbrella', async () => {
    const { id } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, id, 90);

    await remove(id, `freeSubs=true&moveTo=${world.expenseCategoryId}`);

    expect(await countExpenses(world.expenseCategoryId)).toBe(1);
  });

  it('asks for no destination when it holds nothing itself', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);

    expect((await remove(id, 'freeSubs=true')).status).toBe(200);
    expect((await readCategory(subIds[0]))?.parentId).toBeUndefined();
  });

  it('gives a freed sub a name of its own when a regular category has it', async () => {
    await addCategory(world, 'מתנות');
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['מתנות', 'ליסה']);

    await remove(id, 'freeSubs=true');

    expect((await readCategory(subIds[0]))?.name).toBe('מתנות (ליסה)');
    expect((await readCategory(subIds[1]))?.name).toBe('ליסה');
  });

  it('changes nothing when it fails halfway', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, id, 90);
    vi.spyOn(merchantRuleRepository, 'reassignCategory').mockImplementation((() => {
      throw new Error('connection lost');
    }) as never);

    expect((await remove(id, `freeSubs=true&moveTo=${subIds[0]}`)).status).toBe(500);
    expect(await countExpenses(id)).toBe(1);
    expect(String((await readCategory(subIds[0]))?.parentId)).toBe(id);
  });
});

describe('deleting a regular category', () => {
  it('works as before', async () => {
    const emptyId = await addCategory(world, 'ריקה');
    await spend(world, world.expenseCategoryId, 10);

    expect((await remove(emptyId)).status).toBe(200);
    expect((await remove(world.expenseCategoryId)).body.error).toBe('CATEGORY_HAS_TRANSACTIONS');
    expect((await remove(emptyId)).status).toBe(404);
    expect(await Category.countDocuments({ _id: world.expenseCategoryId })).toBe(1);
  });
});
