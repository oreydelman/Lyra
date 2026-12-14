import { ANNOUNCEMENTS } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import User from '../../../src/models/User';
import * as userRepository from '../../../src/repositories/userRepository';
import { asUser } from '../helpers/api';
import { createUser, TestUser } from '../helpers/factories';

const readStored = async (user: TestUser) =>
  (await User.collection.findOne({ email: user.email }))!;

describe('how a user is stored and returned', () => {
  it('stores nothing premium or seen for a new user', async () => {
    const stored = await readStored(await createUser());

    expect(stored).not.toHaveProperty('premium');
    expect(stored).not.toHaveProperty('seen');
  });

  it('stores every flag in its group', async () => {
    const user = await createUser();
    const announcementId = ANNOUNCEMENTS[0]?.id ?? 'announcement';

    await userRepository.grantPremium(user.id);
    await userRepository.markFeedbackSurveySeen(user.id);
    await userRepository.markMonthlyReportSeen(user.id, '2026-11');
    await userRepository.markAnnouncementSeen(user.id, announcementId);
    await userRepository.markPremiumGiftSeen(user.id);
    await userRepository.updateOnboarding(user.id);
    await userRepository.updateAnalyticsConsent(user.id, 'accepted');
    await userRepository.updatePreferences(user.id, 'USD');

    const stored = await readStored(user);
    expect(stored.premium).toMatchObject({ isActive: true, grantedAt: expect.any(Date) });
    expect(stored.seen).toMatchObject({
      premiumGiftAt: expect.any(Date),
      feedbackSurveyAt: expect.any(Date),
      monthlyReportMonth: '2026-11',
      announcementIds: [announcementId],
    });
    expect(stored.activity).toMatchObject({ onboarded: true, activatedAt: expect.any(Date) });
    expect(stored.consent.analytics).toBe('accepted');
    expect(stored.preferences.displayCurrency).toBe('USD');
    expect(await userRepository.findIsPremiumById(user.id)).toBe(true);
  });

  it('still gives the app the flat field names', async () => {
    const user = await createUser();
    await userRepository.grantPremium(user.id);
    await userRepository.updateOnboarding(user.id);

    const res = await asUser(user.id).get('/api/auth/me');

    expect(res.body.data).toMatchObject({
      isPremium: true,
      premiumGiftSeenAt: null,
      hasCompletedOnboarding: true,
      analyticsConsent: 'pending',
      displayCurrency: 'ILS',
      acceptedTermsAt: null,
    });
    for (const group of ['premium', 'consent', 'preferences', 'activity', 'seen']) {
      expect(res.body.data).not.toHaveProperty(group);
    }
  });
});
