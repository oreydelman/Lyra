import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AnalyticsEvent from '../../../src/models/AnalyticsEvent';
import User from '../../../src/models/User';
import { anonymous, asUser } from '../helpers/api';
import { createUser } from '../helpers/factories';

const STEPS_URL = '/api/public/signup/steps';
const REPORT_URL = '/api/admin/signups';

const count = (step: string, source = 'home', channel = 'facebook') =>
  anonymous().post(STEPS_URL).send({ step, source, channel });

const createAdmin = async () => {
  const admin = await createUser();
  await User.updateOne({ _id: admin.id }, { role: 'admin' });

  return admin;
};

// Events are written in the background after the response, so tests wait for them to land.
const waitForEvents = (expected: number) =>
  vi.waitFor(
    async () => {
      const events = await AnalyticsEvent.find().lean();
      expect(events).toHaveLength(expected);

      return events;
    },
    { timeout: 3000, interval: 50 }
  );

beforeEach(async () => {
  await AnalyticsEvent.deleteMany({});
});

describe('counting sign-up steps', () => {
  it('keeps no person and no exact time, not even inside the id', async () => {
    const user = await createUser();

    await asUser(user.id).post(STEPS_URL, {
      step: 'signed_up',
      source: 'blog',
      channel: 'google',
      email: 'dana@example.com',
    });

    const [event] = await waitForEvents(1);
    expect(event).toMatchObject({
      event: 'signup_step',
      subjectId: 'signed_up:blog:google',
      userId: null,
      userName: '',
    });
    expect(event.createdAt.toISOString()).toMatch(/T00:00:00\.000Z$/);
    expect(new Types.ObjectId(event._id).getTimestamp()).toEqual(event.createdAt);
    expect(JSON.stringify(event)).not.toContain('dana');
  });

  it('refuses a source that is not on the list', async () => {
    expect((await count('signed_up', 'dana@example.com')).status).toBe(400);
  });
});

describe('the admin sign-up report', () => {
  it('adds steps up over all sources, and sign-ups by page and by site', async () => {
    const admin = await createAdmin();
    await count('signup_viewed', 'home', 'facebook');
    await count('signup_viewed', 'blog', 'google');
    await count('signed_up', 'blog', 'google');
    await waitForEvents(3);

    const { steps, sources, channels } = (await asUser(admin.id).get(REPORT_URL)).body.data;

    expect(steps).toContainEqual({ step: 'signup_viewed', events: 2 });
    expect(sources).toContainEqual({ source: 'blog', signedUp: 1 });
    expect(sources).toContainEqual({ source: 'home', signedUp: 0 });
    expect(channels).toContainEqual({ channel: 'google', signedUp: 1 });
  });

  it("counts a new user's first steps although they never answered about tracking", async () => {
    const admin = await createAdmin();
    const before = (await asUser(admin.id).get(REPORT_URL)).body.data.newAccounts;
    const user = await createUser();
    await User.updateOne(
      { _id: user.id },
      {
        $set: {
          'consent.analytics': 'pending',
          'consent.termsAt': new Date(),
          'activity.onboarded': true,
        },
      }
    );

    const { newAccounts } = (await asUser(admin.id).get(REPORT_URL)).body.data;

    expect(newAccounts).toEqual({
      created: before.created + 1,
      acceptedTerms: before.acceptedTerms + 1,
      onboarded: before.onboarded + 1,
      savedFirstEntry: before.savedFirstEntry,
    });
  });

  it('is closed to people who are not admins', async () => {
    const user = await createUser();

    expect((await asUser(user.id).get(REPORT_URL)).status).toBe(403);
  });
});
