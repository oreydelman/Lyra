import { ANNOUNCEMENTS, getYearWrapSeenId, isAnnouncementId } from '@lyra/shared';

import { ApiError } from '../../errors/ApiError';
import * as userRepository from '../../repositories/userRepository';
import { track } from '../analyticsService';
import { getCurrentWrapSeason } from '../yearWrapService';
import { selectVisibleAnnouncements } from './selectVisibleAnnouncements';

export const findVisibleAnnouncements = async (userId: string, now = new Date()) => {
  const user = await userRepository.findAnnouncementState(userId);

  if (!user?.createdAt) {
    return [];
  }

  const seenIds = new Set(user.seen?.announcementIds ?? []);

  return selectVisibleAnnouncements(ANNOUNCEMENTS, user.createdAt, now).map(announcement => ({
    announcement,
    isSeen: seenIds.has(announcement.id),
  }));
};

export const markAnnouncementSeen = async (userId: string, announcementId: string) => {
  if (!isAnnouncementId(announcementId) && !isCurrentYearWrap(announcementId)) {
    throw ApiError.notFound('Announcement not found');
  }

  await userRepository.markAnnouncementSeen(userId, announcementId);

  void track(userId, 'announcement_opened', announcementId).catch(err =>
    console.error('Failed to track announcement_opened:', err)
  );
};

// The yearly wrap sits in the bell beside the announcements and is remembered the same way.
const isCurrentYearWrap = (id: string) => {
  const { year, isOpen } = getCurrentWrapSeason();

  return isOpen && id === getYearWrapSeenId(year);
};
