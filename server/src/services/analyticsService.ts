import { AnalyticsEventType } from '../models/AnalyticsEvent';
import User from '../models/User';
import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import { AnnouncementTourOutcome, ShareClickBody } from '../schemas/analyticsSchemas';
import { isExcludedEmail } from '../utils/excludedEmails';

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
