import { PUBLIC_WRAP_STEPS } from '@lyra/shared';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AnalyticsEvent from '../../../src/models/AnalyticsEvent';
import User from '../../../src/models/User';
import { anonymous, asUser } from '../helpers/api';
import { createUser, TestUser } from '../helpers/factories';

const PUBLIC_URL = '/api/public/year-wrap/steps';

const createUserWithConsent = async (analytics: 'accepted' | 'rejected' | 'pending') => {
  const user = await createUser();
  await User.updateOne({ _id: user.id }, { $set: { 'consent.analytics': analytics } });

  return user;
};

const createAdmin = async () => {
  const admin = await createUser();
  await User.updateOne({ _id: admin.id }, { role: 'admin' });

  return admin;
};

const track = (user: TestUser, step: string, entry: string) =>
  asUser(user.id).post('/api/analytics/year-wrap', { step, entry });

// Events are written in the background after the response, so tests wait for them to land.
const waitForEvents = (count: number) =>
  vi.waitFor(
    async () => {
      const events = await AnalyticsEvent.find().lean();
      expect(events).toHaveLength(count);

      return events;
    },
    { timeout: 3000, interval: 50 }
  );

const settle = () => new Promise(resolve => setTimeout(resolve, 300));

beforeEach(async () => {
  await AnalyticsEvent.deleteMany({});
});

describe('counting steps on the public wrap page', () => {
  it('keeps only the step and the hour, even from someone signed in who sends more', async () => {
    const user = await createUserWithConsent('accepted');

    const res = await asUser(user.id).post(PUBLIC_URL, {
      step: 'signed_up',
      userId: user.id,
      fileName: 'dana.xlsx',
      amount: 1234,
    });

    expect(res.status).toBe(200);
    const [event] = await waitForEvents(1);
    expect(event).toMatchObject({
      event: 'year_wrap_public',
      subjectId: 'signed_up',
      userId: null,
      userName: '',
      userAvatar: '',
    });
    expect(event.createdAt.toISOString()).toMatch(/:00:00\.000Z$/);
    expect(JSON.stringify(event)).not.toMatch(/dana|1234/);
  });

  it('refuses a step that is not on the list, and records nothing', async () => {
    const res = await anonymous().post(PUBLIC_URL).send({ step: 'dana.xlsx' });

    expect(res.status).toBe(400);
    await settle();
    expect(await AnalyticsEvent.countDocuments()).toBe(0);
  });
});

describe('opening the wrap inside the app', () => {
  it('records whether it came from the bell or the banner', async () => {
    const user = await createUserWithConsent('accepted');

    await track(user, 'opened', 'bell');

    const [event] = await waitForEvents(1);
    expect(event).toMatchObject({ event: 'year_wrap_opened', subjectId: 'bell' });
    expect(event.userId).toEqual(new Types.ObjectId(user.id));
  });

  it.each(['rejected', 'pending'] as const)('records nothing when consent is %s', async consent => {
    const user = await createUserWithConsent(consent);

    await track(user, 'opened', 'banner');

    await settle();
    expect(await AnalyticsEvent.countDocuments()).toBe(0);
  });

  it('refuses a visitor who is not signed in', async () => {
    const res = await anonymous()
      .post('/api/analytics/year-wrap')
      .send({ step: 'opened', entry: 'bell' });

    expect(res.status).toBe(401);
  });
});

describe('the admin yearly wrap report', () => {
  it('counts people in the app by entry, and visitor steps by action', async () => {
    const admin = await createAdmin();
    const user = await createUserWithConsent('accepted');
    await track(user, 'opened', 'bell');
    await track(user, 'opened', 'bell');
    await anonymous().post(PUBLIC_URL).send({ step: 'page_viewed_guest' });
    await anonymous().post(PUBLIC_URL).send({ step: 'page_viewed_guest' });
    await waitForEvents(4);

    const res = await asUser(admin.id).get('/api/admin/year-wrap');

    expect(res.status).toBe(200);
    const { inApp, publicPage } = res.body.data;
    expect(inApp).toContainEqual({ step: 'opened', entry: 'bell', events: 2, people: 1 });
    expect(inApp).toContainEqual({ step: 'opened', entry: 'banner', events: 0, people: 0 });
    expect(publicPage).toHaveLength(PUBLIC_WRAP_STEPS.length);
    expect(publicPage).toContainEqual({ step: 'page_viewed_guest', events: 2 });
  });

  it('is closed to people who are not admins', async () => {
    const user = await createUser();

    expect((await asUser(user.id).get('/api/admin/year-wrap')).status).toBe(403);
  });

  it('keeps visitor counts out of the recent activity feed', async () => {
    const admin = await createAdmin();
    const user = await createUserWithConsent('accepted');
    await track(user, 'opened', 'banner');
    await anonymous().post(PUBLIC_URL).send({ step: 'wrap_opened' });
    await waitForEvents(2);

    const res = await asUser(admin.id).get('/api/admin/analytics/activity');

    expect(res.body.data.items.map(({ event }: { event: string }) => event)).toEqual([
      'year_wrap_opened',
    ]);
  });
});
