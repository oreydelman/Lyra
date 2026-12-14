import { describe, expect, it } from 'vitest';

import User from '../../../src/models/User';
import { asUser } from '../helpers/api';
import { createUser, TestUser } from '../helpers/factories';

const createAdmin = async () => {
  const admin = await createUser();
  await User.updateOne({ _id: admin.id }, { role: 'admin' });

  return admin;
};

const changePremium = (actor: TestUser, target: TestUser, isPremium: boolean) =>
  asUser(actor.id).patch(`/api/admin/users/${target.id}/premium`, { isPremium });

const seeGift = (user: TestUser) => asUser(user.id).patch('/api/users/me/premium-gift', {});

const findUser = async (user: TestUser) => (await User.findById(user.id))!;

describe('the premium gift screen after granting premium', () => {
  it('is shown again when premium is removed and granted again', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    await changePremium(admin, user, true);
    const firstGrant = (await findUser(user)).premium!.grantedAt!;
    await seeGift(user);

    expect((await findUser(user)).seen?.premiumGiftAt).toBeDefined();

    await changePremium(admin, user, false);
    const res = await changePremium(admin, user, true);

    expect(res.status).toBe(200);
    const regranted = await findUser(user);
    expect(regranted.seen?.premiumGiftAt).toBeUndefined();
    expect(regranted.premium!.grantedAt!.getTime()).toBeGreaterThan(firstGrant.getTime());
  });

  it('stays seen when premium is granted to someone who already has it', async () => {
    const admin = await createAdmin();
    const user = await createUser();

    await changePremium(admin, user, true);
    await seeGift(user);
    await changePremium(admin, user, true);

    expect((await findUser(user)).seen?.premiumGiftAt).toBeDefined();
  });
});
