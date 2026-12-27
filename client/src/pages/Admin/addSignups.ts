import { AdminUserDto, RecentActivityDto } from '@/types/Admin';

import { getUserKey } from './groupActivity';

type SignedUpUser = Pick<AdminUserDto, 'name' | 'picture' | 'createdAt'>;

const toTime = (isoDate: string) => new Date(isoDate).getTime();

const toSignup = ({ name, picture, createdAt }: SignedUpUser): RecentActivityDto => ({
  userName: name,
  userAvatar: picture ?? '',
  event: 'user_created',
  subjectId: null,
  createdAt,
});

const getLoadedSince = (newestFirst: RecentActivityDto[], hasOlderActivity: boolean) => {
  const oldestLoaded = newestFirst.at(-1);

  return hasOlderActivity && oldestLoaded ? toTime(oldestLoaded.createdAt) : -Infinity;
};

// People have not answered the tracking question yet when they sign up, so no event is recorded.
// The users list already knows when each one joined, so the feed takes its sign-ups from there.
export const addSignups = (
  newestFirst: RecentActivityDto[],
  users: SignedUpUser[],
  hasOlderActivity: boolean
): RecentActivityDto[] => {
  const loadedSince = getLoadedSince(newestFirst, hasOlderActivity);
  const recordedSignups = new Set(
    newestFirst.filter(item => item.event === 'user_created').map(getUserKey)
  );

  const missingSignups = users
    .filter(user => toTime(user.createdAt) >= loadedSince)
    .map(toSignup)
    .filter(signup => !recordedSignups.has(getUserKey(signup)));

  return [...newestFirst, ...missingSignups].sort(
    (a, b) => toTime(b.createdAt) - toTime(a.createdAt)
  );
};
