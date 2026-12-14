// Moves the flat user fields into their groups. Every rule merges, so a run at any point is safe:
// the app may already have written the new fields while old code was still writing the old ones.
const MOVED_FIELDS = [
  'isPremium',
  'premiumGrantedAt',
  'acceptedTermsAt',
  'acceptedPrivacyAt',
  'consentVersion',
  'consentLocale',
  'consentIp',
  'consentUserAgent',
  'analyticsConsent',
  'analyticsConsentUpdatedAt',
  'displayCurrency',
  'lastLoginAt',
  'lastActiveAt',
  'activatedAt',
  'hasCompletedOnboarding',
  'premiumGiftSeenAt',
  'feedbackSurveySeenAt',
  'lastMonthlyReportSeenMonth',
  'seenAnnouncementIds',
];

export const HAS_OLD_FIELD = { $or: MOVED_FIELDS.map(field => ({ [field]: { $exists: true } })) };

// '$$REMOVE' leaves the field out, so nothing is stored for a value the user never had.
const keep = (current: string, old: unknown) => ({
  $ifNull: [current, { $ifNull: [old, '$$REMOVE'] }],
});

const latestOf = (current: string, old: string) => ({
  $ifNull: [{ $max: [current, old] }, '$$REMOVE'],
});

const earliestOf = (current: string, old: string) => ({
  $ifNull: [{ $min: [current, old] }, '$$REMOVE'],
});

// Related values travel together, taken from whichever side was written last.
const fromNewerSide = (oldStamp: string, newStamp: string) => (current: string, old: string) => ({
  $cond: [{ $gt: [oldStamp, newStamp] }, keep(old, current), keep(current, old)],
});

const fromNewerTerms = fromNewerSide('$acceptedTermsAt', '$consent.termsAt');
const fromNewerAnalytics = fromNewerSide('$analyticsConsentUpdatedAt', '$consent.analyticsUpdatedAt');

// A gift seen before the latest grant belongs to an earlier one, so it must not hide the new one.
const premiumGiftSeen = {
  $cond: [
    { $gt: [{ $ifNull: ['$premium.grantedAt', '$premiumGrantedAt'] }, '$premiumGiftSeenAt'] },
    '$seen.premiumGiftAt',
    latestOf('$seen.premiumGiftAt', '$premiumGiftSeenAt'),
  ],
};

const announcementIds = {
  $let: {
    vars: {
      ids: {
        $setUnion: [
          { $ifNull: ['$seen.announcementIds', []] },
          { $ifNull: ['$seenAnnouncementIds', []] },
        ],
      },
    },
    in: { $cond: [{ $gt: [{ $size: '$$ids' }, 0] }, '$$ids', '$$REMOVE'] },
  },
};

const copyStage = {
  $set: {
    // A revoke made by the new code must survive, so the old flag only fills a gap.
    'premium.isActive': keep('$premium.isActive', {
      $cond: [{ $eq: ['$isPremium', true] }, true, '$$REMOVE'],
    }),
    'premium.grantedAt': keep('$premium.grantedAt', '$premiumGrantedAt'),

    'consent.termsAt': latestOf('$consent.termsAt', '$acceptedTermsAt'),
    'consent.privacyAt': latestOf('$consent.privacyAt', '$acceptedPrivacyAt'),
    'consent.version': fromNewerTerms('$consent.version', '$consentVersion'),
    'consent.locale': fromNewerTerms('$consent.locale', '$consentLocale'),
    'consent.ip': fromNewerTerms('$consent.ip', '$consentIp'),
    'consent.userAgent': fromNewerTerms('$consent.userAgent', '$consentUserAgent'),
    'consent.analytics': fromNewerAnalytics('$consent.analytics', '$analyticsConsent'),
    'consent.analyticsUpdatedAt': latestOf('$consent.analyticsUpdatedAt', '$analyticsConsentUpdatedAt'),

    'preferences.displayCurrency': keep('$preferences.displayCurrency', '$displayCurrency'),

    'activity.lastLoginAt': latestOf('$activity.lastLoginAt', '$lastLoginAt'),
    'activity.lastActiveAt': latestOf('$activity.lastActiveAt', '$lastActiveAt'),
    'activity.activatedAt': earliestOf('$activity.activatedAt', '$activatedAt'),
    'activity.onboarded': {
      $cond: [
        { $eq: ['$hasCompletedOnboarding', true] },
        true,
        keep('$activity.onboarded', '$hasCompletedOnboarding'),
      ],
    },

    'seen.premiumGiftAt': premiumGiftSeen,
    'seen.feedbackSurveyAt': latestOf('$seen.feedbackSurveyAt', '$feedbackSurveySeenAt'),
    'seen.monthlyReportMonth': latestOf('$seen.monthlyReportMonth', '$lastMonthlyReportSeenMonth'),
    'seen.announcementIds': announcementIds,
  },
};

export const buildUserLayoutPipeline = (removeOld: boolean) =>
  removeOld ? [copyStage, { $unset: MOVED_FIELDS }] : [copyStage];
