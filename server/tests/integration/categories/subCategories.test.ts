import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Category from '../../../src/models/Category';
import { asUser } from '../helpers/api';
import { createUser, createWorld, World } from '../helpers/factories';
import {
  addCategory,
  addSubs,
  countExpenses,
  createUmbrella,
  moveCategory,
  readBudgets,
  readCategory,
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
  vi.useRealTimers();
});

const listCategories = async () =>
  (await asUser(world.id).get('/api/categories')).body.data as {
    _id: string;
    name: string;
    parentId?: string;
    isFrequent: boolean;
  }[];

describe('adding subs', () => {
  it('puts new subs under the umbrella, with its color', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    const res = await addSubs(world, lisaId, ['דייטים', 'מתנות']);

    expect(res.status).toBe(201);
    expect(await Category.countDocuments({ parentId: lisaId })).toBe(2);
    expect(res.body.data[0]).toMatchObject({ name: 'דייטים', parentId: lisaId, color: '#000000' });
  });

  it('leaves regular categories without a parent', async () => {
    await createUmbrella(world, 'ליסה', ['דייטים']);

    const regular = (await listCategories()).find(c => c._id === world.expenseCategoryId);

    expect(regular).not.toHaveProperty('parentId');
  });

  it('allows one level only', async () => {
    const { subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    const other = await createUmbrella(world, 'בית', ['קניות']);

    expect((await addSubs(world, subIds[0], ['מסעדות'])).body.error).toBe('SUB_CANNOT_HOLD_SUBS');
    expect((await moveCategory(world, world.expenseCategoryId, subIds[0])).body.error).toBe(
      'SUB_CANNOT_HOLD_SUBS'
    );
    expect((await moveCategory(world, other.id, subIds[0])).status).toBe(400);
  });

  it('refuses an umbrella inside another umbrella, and a category inside itself', async () => {
    const lisa = await createUmbrella(world, 'ליסה', ['דייטים']);
    const home = await createUmbrella(world, 'בית', ['קניות']);

    expect((await moveCategory(world, home.id, lisa.id)).body.error).toBe('UMBRELLA_CANNOT_BE_SUB');
    expect((await moveCategory(world, world.expenseCategoryId, world.expenseCategoryId)).status).toBe(
      400
    );
  });

  it('is for expenses only', async () => {
    const savingsId = await addCategory(world, 'חיסכון', 'Savings');
    const lisaId = await addCategory(world, 'ליסה');

    expect((await addSubs(world, world.incomeCategoryId, ['בונוס'])).body.error).toBe(
      'ONLY_EXPENSES_HAVE_SUBS'
    );
    expect((await addSubs(world, savingsId, ['קרן'])).status).toBe(400);
    expect((await moveCategory(world, world.incomeCategoryId, lisaId)).status).toBe(400);
    expect((await moveCategory(world, savingsId, lisaId)).status).toBe(400);
  });

  it('refuses the same name twice in one umbrella and the reserved names', async () => {
    const { id } = await createUmbrella(world, 'ליסה', ['דייטים']);

    expect((await addSubs(world, id, ['דייטים'])).body.error).toBe('CATEGORY_NAME_TAKEN');
    expect((await addSubs(world, id, ['טיפוח', 'טיפוח'])).body.error).toBe('CATEGORY_NAME_TAKEN');
    expect((await addSubs(world, id, ['כללי'])).body.error).toBe('CATEGORY_NAME_RESERVED');
    expect((await addSubs(world, id, ['general'])).body.error).toBe('CATEGORY_NAME_RESERVED');
    expect(await Category.countDocuments({ parentId: id })).toBe(1);
  });

  it('allows the same sub name in two umbrellas and next to a regular category', async () => {
    await createUmbrella(world, 'ליסה', ['מתנות']);
    const mom = await createUmbrella(world, 'אמא', ['מתנות']);

    expect(mom.subIds).toHaveLength(1);
    expect(
      (
        await asUser(world.id).post('/api/categories', {
          name: 'מתנות',
          type: 'Expense',
          color: '#111111',
        })
      ).status
    ).toBe(201);
  });

  it('still refuses two regular categories with the same name', async () => {
    const create = () =>
      asUser(world.id).post('/api/categories', { name: 'ספורט', type: 'Expense' });

    expect((await create()).status).toBe(201);
    expect((await create()).status).toBe(409);
  });

  it('locks the type of umbrellas and subs, but lets them be renamed', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    const update = (categoryId: string, body: object) =>
      asUser(world.id).put(`/api/categories/${categoryId}`, body);

    expect((await update(id, { type: 'Income' })).body.error).toBe('CATEGORY_TYPE_LOCKED');
    expect((await update(subIds[0], { type: 'Income' })).body.error).toBe('CATEGORY_TYPE_LOCKED');
    expect((await update(subIds[0], { name: 'מתנות' })).status).toBe(409);
    expect((await update(subIds[0], { name: 'כללי' })).status).toBe(400);
    expect((await update(id, { name: 'אשתי', type: 'Expense' })).status).toBe(200);
    expect(await readCategory(subIds[0])).toMatchObject({ name: 'דייטים' });
    expect(String((await readCategory(subIds[0]))?.parentId)).toBe(id);
  });

  it('keeps umbrellas out of the frequent list, where their general part would hide the subs', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);

    for (const categoryId of [id, id, id, id, subIds[0], subIds[0], subIds[0]]) {
      await spend(world, categoryId, 10);
    }

    const frequent = (await listCategories()).filter(c => c.isFrequent).map(c => c.name);

    expect(frequent).toEqual(['דייטים']);
  });
});

describe('general expenses of an umbrella', () => {
  it('are reported only for umbrellas, and only while there are any', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    await spend(world, subIds[0], 10);
    const readFlag = async () => (await listCategories()).find(c => c._id === id);

    expect(await readFlag()).toMatchObject({ hasGeneralExpenses: false });

    await spend(world, id, 10, '2024-01-01');

    expect(await readFlag()).toMatchObject({ hasGeneralExpenses: true });
    expect((await listCategories()).find(c => c._id === subIds[0])).not.toHaveProperty(
      'hasGeneralExpenses'
    );
  });
});

describe('moving a category in and out of an umbrella', () => {
  it('keeps its id, expenses, budgets and recurring items', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    const giftsId = await addCategory(world, 'מתנות');
    await spend(world, giftsId, 240);
    await spend(world, giftsId, 100, '2025-03-01');
    await setBudget(world, giftsId, 500);
    const template = await asUser(world.id).post('/api/recurring-templates/with-transactions', {
      name: 'Flowers',
      type: 'Expense',
      amount: 80,
      frequency: 'Monthly',
      startDate: '2026-12-01',
      dayOfMonth: 1,
      accountId: world.accountId,
      categoryId: giftsId,
      paymentMethodId: world.bankId,
    });

    expect(template.status).toBe(201);
    expect((await moveCategory(world, giftsId, lisaId)).body.data.parentId).toBe(lisaId);
    expect(await countExpenses(giftsId)).toBe(3);
    expect(await readBudgets(giftsId)).toEqual(['2026-12: 500']);

    const out = await moveCategory(world, giftsId, null);

    expect(out.body.data).not.toHaveProperty('parentId');
    expect(await countExpenses(giftsId)).toBe(3);
    expect(await readBudgets(giftsId)).toEqual(['2026-12: 500']);
    expect((await addSubs(world, giftsId, ['ימי הולדת'], { budgetTo: 0 })).status).toBe(201);
  });

  it('renames a sub that meets a regular category with its name on the way out', async () => {
    await addCategory(world, 'מתנות');
    const { subIds } = await createUmbrella(world, 'ליסה', ['מתנות']);

    expect((await moveCategory(world, subIds[0], null)).body.data.name).toBe('מתנות (ליסה)');
  });

  it('moves a sub from one umbrella straight to another', async () => {
    const lisa = await createUmbrella(world, 'ליסה', ['דייטים', 'מתנות']);
    const mom = await createUmbrella(world, 'אמא', ['טיפוח']);

    expect((await moveCategory(world, lisa.subIds[1], mom.id)).body.data.parentId).toBe(mom.id);
  });
});

describe('handing over the budget of a category that becomes an umbrella', () => {
  it('refuses to go on until one sub is named', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    await setBudget(world, lisaId, 1500);

    expect((await addSubs(world, lisaId, ['דייטים'])).body.error).toBe('UMBRELLA_BUDGET_NEEDS_SUB');
    expect(await Category.countDocuments({ parentId: lisaId })).toBe(0);
    expect(await readBudgets(lisaId)).toEqual(['2026-12: 1500']);
  });

  it('moves this month and later months, and leaves the past alone', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    await setBudget(world, lisaId, 1200, { month: 11 });
    await setBudget(world, lisaId, 1500);
    await setBudget(world, lisaId, 1600, { year: 2027, month: 1 });

    const impact = await asUser(world.id).get(`/api/categories/${lisaId}/impact`);
    expect(impact.body.data.budgets).toEqual([
      { year: 2026, month: 12, limit: 1500 },
      { year: 2027, month: 1, limit: 1600 },
    ]);

    const res = await addSubs(world, lisaId, ['דייטים', 'מתנות'], { budgetTo: 1 });

    expect(await readBudgets(res.body.data[0]._id)).toEqual([]);
    expect(await readBudgets(res.body.data[1]._id)).toEqual(['2026-12: 1500', '2027-1: 1600']);
    expect(await readBudgets(lisaId)).toEqual(['2026-11: 1200']);
  });

  it('adds up when the category that moves in already has a budget', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    const giftsId = await addCategory(world, 'מתנות');
    await setBudget(world, lisaId, 1500);
    await setBudget(world, giftsId, 500);

    expect((await moveCategory(world, giftsId, lisaId)).body.error).toBe('UMBRELLA_BUDGET_NEEDS_SUB');

    await moveCategory(world, giftsId, lisaId, { takesUmbrellaBudget: true });

    expect(await readBudgets(giftsId)).toEqual(['2026-12: 2000']);
    expect(await readBudgets(lisaId)).toEqual([]);
  });

  it('refuses every way of budgeting the umbrella itself', async () => {
    const lisaId = await addCategory(world, 'ליסה');
    await setBudget(world, lisaId, 900, { month: 11 });
    await addSubs(world, lisaId, ['דייטים']);
    const past = (await asUser(world.id).get('/api/budgets?year=2026&month=11')).body.data[0];
    const user = asUser(world.id);
    const target = { categoryId: lisaId, year: 2026, limit: 100 };

    const attempts = [
      await user.post('/api/budgets', { ...target, month: 12 }),
      await user.post('/api/budgets/bulk', { ...target, startMonth: 11, endMonth: 12 }),
      await user.post('/api/budgets/months', { ...target, months: [12] }),
      await user.put(`/api/budgets/${past._id}`, { limit: 1 }),
      await user.delete(`/api/budgets/${past._id}`),
    ];

    expect(attempts.map(res => res.body.error)).toEqual(Array(5).fill('UMBRELLA_BUDGET_IS_A_SUM'));
    expect(await readBudgets(lisaId)).toEqual(['2026-11: 900']);
  });

  it('lets the category hold a budget again after its last sub leaves', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);

    await moveCategory(world, subIds[0], null);

    expect((await setBudget(world, id, 700)).status).toBe(201);
  });
});

describe('who may touch sub-categories', () => {
  it('hides everything from someone outside the household', async () => {
    const { id, subIds } = await createUmbrella(world, 'ליסה', ['דייטים']);
    const stranger = asUser((await createUser()).id);

    const statuses = [
      await stranger.get(`/api/categories/${id}/impact`),
      await stranger.get(`/api/categories/${id}/expenses`),
      await stranger.post(`/api/categories/${id}/subs`, { subs: [{ name: 'x' }] }),
      await stranger.put(`/api/categories/${subIds[0]}/parent`, { parentId: null }),
      await stranger.delete(`/api/categories/${id}?freeSubs=true`),
      await stranger.delete(`/api/categories/${subIds[0]}?moveTo=${id}`),
    ].map(res => res.status);

    expect(statuses).toEqual(Array(6).fill(404));
    expect(await readCategory(subIds[0])).toBeTruthy();
  });

  it('refuses an umbrella from another household', async () => {
    const other = await createWorld();
    const foreignId = await addCategory(other, 'שלהם');

    expect((await moveCategory(world, world.expenseCategoryId, foreignId)).status).toBe(404);
    expect(
      (
        await asUser(world.id).post('/api/budgets/months', {
          categoryId: foreignId,
          year: 2026,
          months: [12],
          limit: 5,
        })
      ).status
    ).toBe(400);
  });
});
