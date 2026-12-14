import { Types } from 'mongoose';
import { describe, expect, it } from 'vitest';

import { buildUserLayoutPipeline, HAS_OLD_FIELD } from '../../../scripts/userLayoutMigration';
import User from '../../../src/models/User';

const EARLIER = new Date('2026-01-10T00:00:00Z');
const LATER = new Date('2026-03-10T00:00:00Z');

const insertRawUser = async (fields: object) => {
  const _id = new Types.ObjectId();
  await User.collection.insertOne({ _id, email: `${_id}@test.com`, name: 'Old User', ...fields });

  return _id;
};

const migrate = (removeOld = false) =>
  User.collection.updateMany(HAS_OLD_FIELD, buildUserLayoutPipeline(removeOld));

const readRaw = async (_id: Types.ObjectId) => (await User.collection.findOne({ _id }))!;

const fullOldUser = {
  isPremium: true,
  premiumGiftSeenAt: EARLIER,
  acceptedTermsAt: EARLIER,
  acceptedPrivacyAt: EARLIER,
  consentVersion: 'v1.0',
  consentLocale: 'he',
  consentIp: '1.1.1.1',
  consentUserAgent: 'agent',
  analyticsConsent: 'accepted',
  analyticsConsentUpdatedAt: EARLIER,
  displayCurrency: 'USD',
  lastLoginAt: EARLIER,
  lastActiveAt: EARLIER,
  activatedAt: EARLIER,
  hasCompletedOnboarding: true,
  feedbackSurveySeenAt: EARLIER,
  lastMonthlyReportSeenMonth: '2026-01',
  seenAnnouncementIds: ['a'],
};

const groupedUser = {
  premium: { isActive: true },
  consent: {
    termsAt: EARLIER,
    privacyAt: EARLIER,
    version: 'v1.0',
    locale: 'he',
    ip: '1.1.1.1',
    userAgent: 'agent',
    analytics: 'accepted',
    analyticsUpdatedAt: EARLIER,
  },
  preferences: { displayCurrency: 'USD' },
  activity: { lastLoginAt: EARLIER, lastActiveAt: EARLIER, activatedAt: EARLIER, onboarded: true },
  seen: {
    premiumGiftAt: EARLIER,
    feedbackSurveyAt: EARLIER,
    monthlyReportMonth: '2026-01',
    announcementIds: ['a'],
  },
};

describe('moving the flat user fields into groups', () => {
  it('copies every value and keeps the old fields until asked to remove them', async () => {
    const id = await insertRawUser(fullOldUser);

    await migrate();

    const user = await readRaw(id);
    expect(user).toMatchObject(groupedUser);
    expect(user.displayCurrency).toBe('USD');
  });

  it('removes every old field and changes nothing when run again', async () => {
    const id = await insertRawUser(fullOldUser);

    await migrate(true);
    await migrate(true);

    const { _id, email, name, ...stored } = await readRaw(id);
    expect(stored).toEqual(groupedUser);
  });

  it('stores nothing for a user who is not premium and has seen nothing', async () => {
    const id = await insertRawUser({
      isPremium: false,
      premiumGiftSeenAt: null,
      analyticsConsent: 'pending',
      analyticsConsentUpdatedAt: null,
      hasCompletedOnboarding: false,
      seenAnnouncementIds: [],
    });

    await migrate(true);

    const user = await readRaw(id);
    expect(Object.keys(user.premium ?? {})).toEqual([]);
    expect(Object.keys(user.seen ?? {})).toEqual([]);
    expect(user.consent).toEqual({ analytics: 'pending' });
    expect(user.activity).toEqual({ onboarded: false });
  });

  it('keeps what the new code wrote and picks up what old code wrote later', async () => {
    const id = await insertRawUser({
      analyticsConsent: 'rejected',
      analyticsConsentUpdatedAt: LATER,
      consentVersion: 'v1.0',
      acceptedTermsAt: EARLIER,
      lastActiveAt: LATER,
      activatedAt: LATER,
      isPremium: true,
      displayCurrency: 'ILS',
      seenAnnouncementIds: ['a', 'b'],
      premium: { isActive: false },
      consent: { analytics: 'accepted', analyticsUpdatedAt: EARLIER, version: 'v2.0', termsAt: LATER },
      preferences: { displayCurrency: 'EUR' },
      activity: { lastActiveAt: EARLIER, activatedAt: EARLIER },
      seen: { announcementIds: ['c'] },
    });

    await migrate(true);

    const user = await readRaw(id);
    expect(user.consent).toMatchObject({ analytics: 'rejected', version: 'v2.0', termsAt: LATER });
    expect(user.activity).toEqual({ lastActiveAt: LATER, activatedAt: EARLIER });
    expect(user.premium.isActive).toBe(false);
    expect(user.preferences.displayCurrency).toBe('EUR');
    expect([...user.seen.announcementIds].sort()).toEqual(['a', 'b', 'c']);
  });

  it('does not bring back a seen gift after premium was granted again', async () => {
    const id = await insertRawUser({ premiumGiftSeenAt: EARLIER, premium: { grantedAt: LATER } });

    await migrate(true);

    expect((await readRaw(id)).seen?.premiumGiftAt).toBeUndefined();
  });
});
