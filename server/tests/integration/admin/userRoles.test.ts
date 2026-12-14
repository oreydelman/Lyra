import { describe, expect, it } from 'vitest';

import User from '../../../src/models/User';
import UserActivityEvent from '../../../src/models/UserActivityEvent';
import { asUser } from '../helpers/api';
import { createUser, createWorld, seedTransaction, TestUser } from '../helpers/factories';

const createAdmin = async () => {
  const admin = await createUser();
  await User.updateOne({ _id: admin.id }, { role: 'admin' });

  return admin;
};

const roleOf = async (user: TestUser) => (await User.findById(user.id))?.role;

const changeRole = (actor: TestUser, target: TestUser | string, role: string) =>
  asUser(actor.id).patch(`/api/admin/users/${typeof target === 'string' ? target : target.id}/role`, {
    role,
  });

describe('granting and revoking admin', () => {
  it('lets an admin promote a user, who then gets admin access immediately', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    expect((await asUser(user.id).get('/api/admin/users')).status).toBe(403);

    const res = await changeRole(admin, user, 'admin');

    expect(res.status).toBe(200);
    expect(await roleOf(user)).toBe('admin');
    expect((await asUser(user.id).get('/api/admin/users')).status).toBe(200);
  });

  it('lets an admin revoke admin, which takes effect on the very next request', async () => {
    const admin = await createAdmin();
    const other = await createAdmin();

    expect((await asUser(other.id).get('/api/admin/users')).status).toBe(200);

    const res = await changeRole(admin, other, 'user');

    expect(res.status).toBe(200);
    expect(await roleOf(other)).toBe('user');
    expect((await asUser(other.id).get('/api/admin/users')).status).toBe(403);
  });

  it('records who granted or revoked admin, and for whom', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    await changeRole(admin, user, 'admin');
    await changeRole(admin, user, 'user');

    const events = await UserActivityEvent.find({ targetUserId: user.id }).sort({ occurredAt: 1 });

    expect(events.map(e => e.type)).toEqual(['ADMIN_ROLE_GRANTED', 'ADMIN_ROLE_REVOKED']);
    expect(events.every(e => e.userId?.toString() === admin.id)).toBe(true);
  });

  it('does nothing, and records nothing, when the role is already set', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    const res = await changeRole(admin, user, 'user');

    expect(res.status).toBe(200);
    expect(await UserActivityEvent.countDocuments({ targetUserId: user.id })).toBe(0);
  });

  it('refuses a non-admin and leaves the role unchanged', async () => {
    const attacker = await createUser();
    const victim = await createUser();

    const res = await changeRole(attacker, victim, 'admin');

    expect(res.status).toBe(403);
    expect(await roleOf(victim)).toBe('user');
  });

  it("refuses to change the admin's own role", async () => {
    const admin = await createAdmin();

    const res = await changeRole(admin, admin, 'user');

    expect(res.status).toBe(403);
    expect(await roleOf(admin)).toBe('admin');
  });

  it('rejects an unknown user, a malformed id and an invalid role', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    expect((await changeRole(admin, '64b7f0f0f0f0f0f0f0f0f0f0', 'admin')).status).toBe(404);
    expect((await changeRole(admin, 'not-an-id', 'admin')).status).toBe(400);
    expect((await changeRole(admin, user, 'superuser')).status).toBe(400);
    expect(await roleOf(user)).toBe('user');
  });
});

describe('admin users list', () => {
  it('shows role and consent, and hides last active unless analytics was accepted', async () => {
    const admin = await createAdmin();
    const consented = await createUser();
    const notConsented = await createUser();
    const lastActiveAt = new Date('2026-12-01T10:00:00.000Z');

    await User.updateOne({ _id: consented.id }, { 'consent.analytics': 'accepted', 'activity.lastActiveAt': lastActiveAt });
    await User.updateOne({ _id: notConsented.id }, { 'consent.analytics': 'rejected', 'activity.lastActiveAt': lastActiveAt });

    const res = await asUser(admin.id).get('/api/admin/users');
    const byId = new Map<string, { role: string; lastActiveAt?: string }>(
      res.body.data.map((u: { id: string; role: string; lastActiveAt?: string }) => [u.id, u]),
    );

    expect(byId.get(consented.id)?.lastActiveAt).toBe(lastActiveAt.toISOString());
    expect(byId.get(notConsented.id)?.lastActiveAt).toBeUndefined();
    expect(byId.get(admin.id)?.role).toBe('admin');
  });
});

describe('admin user summary', () => {
  it('counts only what the user has, and is admin-only', async () => {
    const admin = await createAdmin();
    const world = await createWorld();

    const empty = await asUser(admin.id).get(`/api/admin/users/${world.id}/summary`);

    expect(empty.status).toBe(200);
    expect(empty.body.data).toEqual({
      transactions: 0,
      recurring: 0,
      budgets: 0,
      goals: 0,
      investments: 0,
      households: 0,
      storageBytes: 0,
    });

    await seedTransaction({
      type: 'Expense',
      amountCents: 1000,
      date: '2026-12-01',
      accountId: world.accountId,
      categoryId: world.expenseCategoryId,
      userId: world.id,
      workspaceId: world.workspaceId,
    });

    const withTx = await asUser(admin.id).get(`/api/admin/users/${world.id}/summary`);

    expect(withTx.body.data.transactions).toBe(1);
    expect((await asUser(world.id).get(`/api/admin/users/${world.id}/summary`)).status).toBe(403);
  });
});
