import { getYearWrapSeenId, OPENS_ON_DECEMBER } from '@lyra/shared';

import * as userRepository from '../../repositories/userRepository';
import { AppNotification } from '../../types/Notification';
import { getCurrentWrapSeason } from '../yearWrapService';

const DECEMBER_INDEX = 11;

export const findYearWrapNotifications = async (userId: string): Promise<AppNotification[]> => {
  const { year, isAnnounced } = getCurrentWrapSeason();

  if (!isAnnounced) {
    return [];
  }

  const user = await userRepository.findAnnouncementState(userId);
  const id = getYearWrapSeenId(year);

  return [
    {
      id,
      type: 'yearWrap',
      section: 'update',
      createdAt: new Date(Date.UTC(year, DECEMBER_INDEX, OPENS_ON_DECEMBER)),
      data: { year, isSeen: Boolean(user?.seen?.announcementIds?.includes(id)) },
    },
  ];
};
