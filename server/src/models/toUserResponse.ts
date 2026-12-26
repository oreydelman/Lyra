import type { IUser } from './User';

// The app keeps the flat field names, so copies cached on devices survive changes to the stored layout.
export const toUserResponse = (_doc: unknown, stored: IUser) => {
  const { premium, consent, preferences, activity, seen, providers, auth, ...identity } = stored;

  return {
    ...identity,
    providers,
    hasPassword: !!auth?.passwordSetAt,
    isPremium: premium?.isActive === true,
    premiumGrantedAt: premium?.grantedAt,
    premiumGiftSeenAt: seen?.premiumGiftAt ?? null,
    acceptedTermsAt: consent?.termsAt ?? null,
    consentVersion: consent?.version,
    analyticsConsent: consent?.analytics,
    analyticsConsentUpdatedAt: consent?.analyticsUpdatedAt ?? null,
    displayCurrency: preferences?.displayCurrency,
    hasCompletedOnboarding: activity?.onboarded === true,
  };
};
