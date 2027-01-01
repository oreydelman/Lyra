import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { asUser } from '../helpers/api';
import { createWorld } from '../helpers/factories';

const getFromBell = async (userId: string) => {
  const res = await asUser(userId).get('/api/notifications');
  expect(res.status).toBe(200);

  return res.body.data.find(({ type }: { type: string }) => type === 'yearWrap');
};

describe('the yearly wrap in the bell', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26T10:00:00Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is new until this person opens it, and stays new for others', async () => {
    const [world, other] = [await createWorld(), await createWorld()];
    expect(await getFromBell(world.id)).toMatchObject({
      section: 'update',
      data: { year: 2026, isSeen: false },
    });

    const res = await asUser(world.id).post('/api/announcements/year-wrap-2026/seen');

    expect(res.status).toBe(200);
    expect((await getFromBell(world.id)).data.isSeen).toBe(true);
    expect((await getFromBell(other.id)).data.isSeen).toBe(false);
  });

  it('is there through January 7 in Israel and gone after it', async () => {
    const world = await createWorld();

    vi.setSystemTime(new Date('2027-01-07T21:59:00Z'));
    expect(await getFromBell(world.id)).toBeDefined();

    vi.setSystemTime(new Date('2027-01-07T22:01:00Z'));
    expect(await getFromBell(world.id)).toBeUndefined();
  });

  it('refuses to save a wrap of any other year, or anything made up', async () => {
    const world = await createWorld();

    for (const id of ['year-wrap-2025', 'year-wrap-2027', 'year-wrap-x']) {
      expect((await asUser(world.id).post(`/api/announcements/${id}/seen`)).status).toBe(404);
    }
  });
});
