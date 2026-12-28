import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

import McpCategoryBatch from '../../../src/models/McpCategoryBatch';
import User from '../../../src/models/User';
import Workspace from '../../../src/models/Workspace';
import WorkspaceMember from '../../../src/models/WorkspaceMember';
import { asUser } from '../helpers/api';
import { addMember, createCategory, createUser, createWorld, World } from '../helpers/factories';
import { callTool } from '../helpers/mcp';
import {
  categoryOf,
  changedRecords,
  connectApp,
  preview,
  previewAndSave,
  projectedId,
  readDatabase,
  save,
  seedExpense,
  seedSeries,
  undo,
} from '../helpers/mcpEditing';

vi.mock('../../../src/services/emailService', () => ({
  sendDeletionAlert: vi.fn(async () => ({ delivered: true })),
}));

const HISTORY = '/api/mcp/category-batches';

const markedWorld = async (tag: string) => {
  const world = await createWorld();
  await User.updateOne({ _id: world.id }, { name: `member-${tag}` });
  const scope = { userId: world.id, workspaceId: world.workspaceId };
  const target = await createCategory(scope, 'Expense', `target-${tag}`);
  const expense = await seedExpense(world, { name: `expense-${tag}`, note: `note-${tag}` });
  const series = await seedSeries(world, { name: `series-${tag}` });

  return { ...world, target, expense, series, ...(await connectApp(world)) };
};

const historyOf = async (userId: string) => (await asUser(userId).get(HISTORY)).body.data;

describe('between two households', () => {
  it('neither sees, changes, saves, undoes nor names anything of the other', async () => {
    const dana = await markedWorld('dana');
    const noa = await markedWorld('noa');
    const danaBatch = await previewAndSave(dana.token, [
      { transactionId: dana.expense, category: dana.target },
    ]);
    const danaPreview = await preview(dana.token, [
      { transactionId: dana.expense, category: dana.expenseCategoryId },
    ]);
    const before = await readDatabase();

    const answers = [
      await preview(noa.token, [{ transactionId: dana.expense, category: noa.target }]),
      await preview(noa.token, [{ transactionId: noa.expense, category: dana.target }]),
      await preview(noa.token, [{ transactionId: noa.expense, category: 'target-dana' }]),
      await preview(noa.token, [
        {
          transactionId: projectedId(dana.series, 1),
          category: noa.target,
          includeFuturePayments: true,
        },
      ]),
      // One foreign id among good ones stops the whole list.
      await preview(noa.token, [
        { transactionId: noa.expense, category: noa.target },
        { transactionId: dana.expense, category: noa.target },
      ]),
      await save(noa.token, danaPreview.structuredContent.previewId),
      await save(noa.token, danaBatch),
      await undo(noa.token, danaBatch),
    ];

    answers.forEach(answer => expect(answer.isError).toBe(true));
    expect(changedRecords(before, await readDatabase())).toEqual([]);

    const seen = JSON.stringify([
      // The words of the request itself come back in the refusal.
      answers.map(({ content }) =>
        content[0].text.replace('"target-dana"', '').replace(dana.target, '')
      ),
      await callTool(noa.token, 'listCategories', {}),
      await callTool(noa.token, 'searchTransactions', { from: '2026-01-01', to: '2027-12-01' }),
      await historyOf(noa.id),
    ]);

    expect(seen).toContain('target-noa');
    expect(seen).not.toMatch(/(member|target|expense|series|note)-dana/);
    expect(seen).not.toContain(dana.target);
  });

  it('gives the same answer for an id of another household and one that never existed', async () => {
    const dana = await markedWorld('dana');
    const noa = await markedWorld('noa');
    const batch = await previewAndSave(dana.token, [
      { transactionId: dana.expense, category: dana.target },
    ]);
    const missing = new Types.ObjectId().toString();
    const withoutId = async (answer: Promise<{ content: { text: string }[] }>, id: string) =>
      (await answer).content[0].text.replaceAll(id, 'ID');
    const previewOf = (transactionId: string, category: string) =>
      preview(noa.token, [{ transactionId, category }]);

    expect(await withoutId(previewOf(dana.expense, noa.target), dana.expense)).toBe(
      await withoutId(previewOf(missing, noa.target), missing)
    );
    expect(await withoutId(previewOf(noa.expense, dana.target), dana.target)).toBe(
      await withoutId(previewOf(noa.expense, missing), missing)
    );
    expect(await withoutId(undo(noa.token, batch), batch)).toBe(
      await withoutId(undo(noa.token, missing), missing)
    );
  });

  it('keeps the history and its undo in Lyra inside the open household', async () => {
    const dana = await markedWorld('dana');
    const noa = await markedWorld('noa');
    const batch = await previewAndSave(dana.token, [
      { transactionId: dana.expense, category: dana.target },
    ]);

    expect((await historyOf(dana.id)).batches).toHaveLength(1);
    expect(await historyOf(noa.id)).toEqual({ batches: [], hasMore: false });
    expect((await asUser(noa.id).post(`${HISTORY}/${batch}/undo`)).status).toBe(404);
    expect((await asUser(noa.id).post(`${HISTORY}/not-an-id/undo`)).status).toBe(404);
    expect(await categoryOf(dana.expense)).toBe(dana.target);
  });

  it('keeps the two households of one person apart', async () => {
    const dana = await markedWorld('dana');
    const noa = await markedWorld('noa');
    await addMember(noa.workspaceId, dana.id, 'member');
    const shared = await connectApp({ id: dana.id, workspaceId: noa.workspaceId });
    const batch = await previewAndSave(dana.token, [
      { transactionId: dana.expense, category: dana.target },
    ]);

    expect(
      (await preview(shared.token, [{ transactionId: dana.expense, category: noa.target }])).isError
    ).toBe(true);
    expect(
      (await preview(dana.token, [{ transactionId: noa.expense, category: dana.target }])).isError
    ).toBe(true);
    expect((await undo(shared.token, batch)).isError).toBe(true);
    expect(await categoryOf(dana.expense)).toBe(dana.target);
  });

  it("does not let anyone touch another person's switch, even in the same household", async () => {
    const dana = await markedWorld('dana');
    const noa = await createUser();
    await addMember(dana.workspaceId, noa.id, 'owner');
    const { connectionId } = await connectApp(dana, { canEdit: false });

    const res = await asUser(noa.id).put(`/api/mcp/connections/${connectionId}/category-editing`, {
      isAllowed: true,
    });

    expect(res.status).toBe(404);
  });
});

describe('inside a shared household', () => {
  const sharedHousehold = async () => {
    const dana = await markedWorld('dana');
    await Workspace.updateOne({ _id: dana.workspaceId }, { type: 'shared' });
    const lisa = await createUser();
    await User.updateOne(
      { _id: lisa.id },
      { name: 'Lisa', activeWorkspaceId: new Types.ObjectId(dana.workspaceId) }
    );
    await addMember(dana.workspaceId, lisa.id, 'member');
    const lisaApp = await connectApp({ id: lisa.id, workspaceId: dana.workspaceId });
    const batch = await previewAndSave(dana.token, [
      { transactionId: dana.expense, category: dana.target },
    ]);

    return { dana, lisa, lisaApp, batch };
  };

  it("undoes only its own person's changes through the assistant, and anyone's in Lyra", async () => {
    const { dana, lisa, lisaApp, batch } = await sharedHousehold();

    expect((await undo(lisaApp.token, batch)).isError).toBe(true);
    expect((await save(lisaApp.token, batch)).isError).toBe(true);
    expect(await categoryOf(dana.expense)).toBe(dana.target);

    const [seen] = (await historyOf(lisa.id)).batches;
    const res = await asUser(lisa.id).post(`${HISTORY}/${batch}/undo`);

    expect(seen).toMatchObject({
      id: batch,
      appName: 'Claude',
      userName: 'member-dana',
      undoneAt: null,
      changes: [{ name: 'expense-dana', to: 'target-dana', isFuturePayments: false }],
    });
    expect(res.status).toBe(200);
    expect(res.body.data.undoneAt).not.toBeNull();
    expect(await categoryOf(dana.expense)).toBe(dana.expenseCategoryId);
  });

  it('undoes in Lyra after the app was disconnected', async () => {
    const { dana, batch } = await sharedHousehold();
    await asUser(dana.id).delete(`/api/mcp/connections/${dana.connectionId}`);

    expect((await asUser(dana.id).post(`${HISTORY}/${batch}/undo`)).status).toBe(200);
    expect(await categoryOf(dana.expense)).toBe(dana.expenseCategoryId);
  });

  it('closes the history to someone who left', async () => {
    const { dana, lisa, batch } = await sharedHousehold();
    await WorkspaceMember.deleteOne({ workspaceId: dana.workspaceId, userId: lisa.id });

    expect((await historyOf(lisa.id)).batches).toEqual([]);
    expect((await asUser(lisa.id).post(`${HISTORY}/${batch}/undo`)).status).toBe(404);
  });

  it('keeps the changes without a name once the person deleted their account', async () => {
    const { dana, lisa, lisaApp } = await sharedHousehold();
    const batch = await previewAndSave(lisaApp.token, [
      { transactionId: dana.expense, category: dana.expenseCategoryId },
    ]);

    expect((await asUser(lisa.id).delete(`/api/users/${lisa.id}`, {})).status).toBe(200);

    const [latest] = (await historyOf(dana.id)).batches;
    expect(latest).toMatchObject({ id: batch, userName: '__anonymous__' });
    expect((await McpCategoryBatch.findById(batch).lean())?.userId).toBeNull();
  });

  it('deletes the changes together with the household', async () => {
    const dana = await markedWorld('dana');
    await previewAndSave(dana.token, [{ transactionId: dana.expense, category: dana.target }]);

    expect((await asUser(dana.id).delete(`/api/users/${dana.id}`, {})).status).toBe(200);
    expect(await McpCategoryBatch.countDocuments({ workspaceId: dana.workspaceId })).toBe(0);
  });
});

describe('the history', () => {
  it('returns five at a time, newest first, without unsaved previews', async () => {
    const world: World = await createWorld();
    const target = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense',
      'Dates'
    );
    const { token } = await connectApp(world);
    const id = await seedExpense(world);
    const ids: string[] = [];

    for (let index = 0; index < 7; index++) {
      const category = index % 2 === 0 ? target : world.expenseCategoryId;
      ids.unshift(await previewAndSave(token, [{ transactionId: id, category }]));
    }

    await preview(token, [{ transactionId: id, category: world.expenseCategoryId }]);

    const first = await historyOf(world.id);
    const rest = (await asUser(world.id).get(`${HISTORY}?skip=5`)).body.data;

    expect(first.hasMore).toBe(true);
    expect(rest.hasMore).toBe(false);
    expect([...first.batches, ...rest.batches].map(batch => batch.id)).toEqual(ids);
    expect((await asUser(world.id).get(`${HISTORY}?skip=-1`)).status).toBe(400);
  });

  it('keeps a preview for an hour and a saved batch for a year', async () => {
    const world = await markedWorld('dana');
    const { structuredContent } = await preview(world.token, [
      { transactionId: world.expense, category: world.target },
    ]);
    const hoursLeft = async () => {
      const batch = await McpCategoryBatch.findById(structuredContent.previewId).lean();

      return (batch!.expiresAt.getTime() - Date.now()) / 3_600_000;
    };
    const beforeSave = await hoursLeft();
    await save(world.token, structuredContent.previewId);
    const daysLeft = (await hoursLeft()) / 24;
    const indexes = await McpCategoryBatch.collection.indexes();

    expect(beforeSave).toBeGreaterThan(0.95);
    expect(beforeSave).toBeLessThanOrEqual(1);
    expect(daysLeft).toBeGreaterThan(364);
    expect(daysLeft).toBeLessThanOrEqual(365);
    expect(indexes.find(({ key }) => key.expiresAt)?.expireAfterSeconds).toBe(0);
  });
});
