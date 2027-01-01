import { describe, expect, it } from 'vitest';

import Account from '../../../src/models/Account';
import { asUser } from '../helpers/api';
import { createWorld, World } from '../helpers/factories';

const readAccount = async (world: World) =>
  (await asUser(world.id).get(`/api/accounts/${world.accountId}`)).body.data;

const saveAccount = (world: World, body: object) =>
  asUser(world.id).put(`/api/accounts/${world.accountId}`, body);

describe('overdraft limit of an account', () => {
  it('is missing from accounts that never had one', async () => {
    const world = await createWorld();

    expect(await readAccount(world)).not.toHaveProperty('overdraftLimit');
    expect(await Account.findById(world.accountId).lean()).not.toHaveProperty('overdraftLimit');
  });

  it('is saved in cents and read back in shekels, on its own and in the list', async () => {
    const world = await createWorld();

    const saved = await saveAccount(world, { overdraftLimit: 5000.55 });
    const list = await asUser(world.id).get('/api/accounts');

    expect(saved.body.data.overdraftLimit).toBe(5000.55);
    expect((await readAccount(world)).overdraftLimit).toBe(5000.55);
    expect(list.body.data[0].overdraftLimit).toBe(5000.55);
    expect((await Account.findById(world.accountId).lean())?.overdraftLimit).toBe(500055);
  });

  it('can be given when the account is created', async () => {
    const world = await createWorld();

    const created = await asUser(world.id).post('/api/accounts', {
      name: 'Joint',
      balance: 120.5,
      overdraftLimit: 2000,
    });

    expect(created.body.data).toMatchObject({ name: 'Joint', balance: 120.5, overdraftLimit: 2000 });
  });

  it('accepts zero, for a bank that allows no overdraft at all', async () => {
    const world = await createWorld();

    await saveAccount(world, { overdraftLimit: 0 });

    expect((await readAccount(world)).overdraftLimit).toBe(0);
  });

  it('is cleared by an empty value, and left alone when it is not sent', async () => {
    const world = await createWorld();
    await saveAccount(world, { overdraftLimit: 3000 });

    await saveAccount(world, { name: 'Renamed' });
    expect((await readAccount(world)).overdraftLimit).toBe(3000);

    await saveAccount(world, { overdraftLimit: null });
    expect((await readAccount(world)).overdraftLimit).toBeNull();
  });

  it('does not change the balance', async () => {
    const world = await createWorld();
    const before = await readAccount(world);

    await saveAccount(world, { overdraftLimit: 3000 });

    const after = await readAccount(world);
    expect(after.balance).toBe(before.balance);
    expect(after.checkpointDate).toBe(before.checkpointDate);
  });

  it('refuses a negative limit', async () => {
    const world = await createWorld();

    expect((await saveAccount(world, { overdraftLimit: -100 })).status).toBe(400);
  });
});
