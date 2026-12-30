import {
  FirstTransactionEntry,
  ImportFailureReason,
  PublicWrapStep,
  SignupStepDTO,
  toCrashSubject,
  YearWrapEntry,
  YearWrapStep,
} from '@lyra/shared';

import { AnalyticsEventType } from '../models/AnalyticsEvent';
import User from '../models/User';
import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import { AnnouncementTourOutcome, ShareClickBody } from '../schemas/analyticsSchemas';
import { isExcludedEmail } from '../utils/excludedEmails';
import { toSignupSubject } from '../utils/signupSubject';

export interface UserAnalyticsSnapshot {
  userId: string;
  email: string;
  name: string;
  picture: string;
  analyticsConsent: string;
}

export const captureUserSnapshot = async (
  userId: string
): Promise<UserAnalyticsSnapshot | null> => {
  const user = await User.findById(userId).select('email name picture consent.analytics').lean();

  if (!user) {
    return null;
  }

  return {
    userId,
    email: user.email ?? '',
    name: user.name ?? '',
    picture: user.picture ?? '',
    analyticsConsent: user.consent?.analytics ?? '',
  };
};

const insertIfConsented = async (
  event: AnalyticsEventType,
  snapshot: UserAnalyticsSnapshot,
  subjectId: string | null = null
) => {
  if (isExcludedEmail(snapshot.email)) {
    return;
  }

  if (snapshot.analyticsConsent !== 'accepted') {
    return;
  }

  return analyticsEventRepository.insertEvent(
    event,
    snapshot.userId,
    snapshot.name,
    snapshot.picture,
    subjectId
  );
};

export const track = async (
  userId: string,
  event: AnalyticsEventType,
  subjectId: string | null = null
) => {
  const snapshot = await captureUserSnapshot(userId);

  if (!snapshot) {
    return;
  }

  return insertIfConsented(event, snapshot, subjectId);
};

export const trackWithSnapshot = async (
  event: AnalyticsEventType,
  snapshot: UserAnalyticsSnapshot
) => insertIfConsented(event, snapshot);

export const countByEvent = async (event: AnalyticsEventType, since?: Date) =>
  analyticsEventRepository.countByEvent(event, since);

export const recordShareClick = async (userId: string, method?: ShareClickBody['method']) => {
  void track(userId, 'share_clicked', method ?? null).catch(err =>
    console.error('Failed to track share_clicked:', err)
  );
};

export const recordPwaInstall = async (userId: string) => {
  void track(userId, 'pwa_installed').catch(err =>
    console.error('Failed to track pwa_installed:', err)
  );
};

export const recordCategoryTrendsView = async (userId: string) => {
  void track(userId, 'category_trends_viewed').catch(err =>
    console.error('Failed to track category_trends_viewed:', err)
  );
};

export const recordAnnouncementTour = async (
  userId: string,
  announcementId: string,
  outcome: AnnouncementTourOutcome
) => {
  const event = outcome === 'completed' ? 'announcement_tour_completed' : 'announcement_tour_skipped';

  void track(userId, event, announcementId).catch(err =>
    console.error(`Failed to track ${event}:`, err)
  );
};

// Failure events are fire and forget: the request answers at once and a failed write is only logged,
// so recording never slows or breaks what the person is doing.
const trackInBackground = (userId: string, event: AnalyticsEventType, subjectId: string) => {
  void track(userId, event, subjectId).catch(err => console.error(`Failed to track ${event}:`, err));
};

export const recordImportFailure = async (userId: string, reason: ImportFailureReason) => {
  trackInBackground(userId, 'import_failed', reason);
};

export const recordAppCrash = async (userId: string, page: string, description: string) => {
  trackInBackground(userId, 'app_crashed', toCrashSubject(page, description));
};

export const recordYearWrapStep = async (
  userId: string,
  step: YearWrapStep,
  entry: YearWrapEntry
) => {
  trackInBackground(userId, `year_wrap_${step}`, entry);
};

export const countPublicWrapStep = async (step: PublicWrapStep) => {
  void analyticsEventRepository
    .insertAnonymousEvent('year_wrap_public', step, startOfHour(new Date()))
    .catch(err => console.error('Failed to count a public wrap step:', err));
};

// The day only: this row also says where the visitor came from, so it gives away less about when.
export const countSignupStep = async (signupStep: SignupStepDTO) => {
  void analyticsEventRepository
    .insertAnonymousEvent('signup_step', toSignupSubject(signupStep), startOfDay(new Date()))
    .catch(err => console.error('Failed to count a sign-up step:', err));
};

// An exact time next to a signup would point at the account that was opened at that moment.
const startOfHour = (date: Date): Date => new Date(new Date(date).setUTCMinutes(0, 0, 0));

const startOfDay = (date: Date): Date => new Date(new Date(date).setUTCHours(0, 0, 0, 0));

export const recordFirstTransactionStarted = async (userId: string, entry: FirstTransactionEntry) => {
  void trackFirstTransactionStartedOnce(userId, entry).catch(err =>
    console.error('Failed to track first_transaction_started:', err)
  );
};

// Counts what this person created, not what their household holds, so a partner who joins a
// shared household full of transactions still counts as starting their first one.
const trackFirstTransactionStartedOnce = async (userId: string, entry: FirstTransactionEntry) => {
  const [hasTransaction, hasRule, alreadyRecorded] = await Promise.all([
    transactionRepository.existsForUser(userId),
    recurringTemplateRepository.existsForUser(userId),
    analyticsEventRepository.existsForUser('first_transaction_started', userId),
  ]);

  if (hasTransaction || hasRule || alreadyRecorded) {
    return;
  }

  return track(userId, 'first_transaction_started', entry);
};
