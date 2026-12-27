import { RecentActivityDto } from '@/types/Admin';

export interface ActivityGroup {
  id: string;
  userKey: string;
  userName: string;
  userAvatar: string;
  latestAt: string;
  oldestAt: string;
  events: RecentActivityDto[];
}

export interface ActivityGroupAnchor {
  userKey: string;
  occurredAt: string;
}

// Analytics events carry no user id, so name + avatar is the closest thing to an identity.
export const getUserKey = ({ userName, userAvatar }: RecentActivityDto) =>
  JSON.stringify([userName, userAvatar]);

const toTime = (isoDate: string) => new Date(isoDate).getTime();

const startGroup = (item: RecentActivityDto, userKey: string): ActivityGroup => ({
  id: `${userKey}-${item.createdAt}`,
  userKey,
  userName: item.userName,
  userAvatar: item.userAvatar,
  latestAt: item.createdAt,
  oldestAt: item.createdAt,
  events: [item],
});

const addToGroup = (group: ActivityGroup, item: RecentActivityDto) => {
  group.events.push(item);
  group.oldestAt = item.createdAt;
  group.id = `${group.userKey}-${item.createdAt}`;
};

export const groupActivity = (newestFirst: RecentActivityDto[]): ActivityGroup[] => {
  const groups: ActivityGroup[] = [];

  newestFirst.forEach((item, index) => {
    // Anonymized events have no name and may belong to different people, so they never merge.
    const isAnonymous = !item.userName;
    const userKey = isAnonymous ? `anonymous-${index}` : getUserKey(item);
    const previousGroup = groups.at(-1);

    if (previousGroup?.userKey === userKey) {
      addToGroup(previousGroup, item);

      return;
    }

    groups.push(startGroup(item, userKey));
  });

  return groups;
};

// A group has no permanent id: new events move its newest edge and older pages move its oldest one.
// Matching a remembered moment against the group's time span survives both.
export const isAnchorInGroup = (anchor: ActivityGroupAnchor, group: ActivityGroup) => {
  const anchorTime = toTime(anchor.occurredAt);

  return (
    anchor.userKey === group.userKey &&
    anchorTime <= toTime(group.latestAt) &&
    anchorTime >= toTime(group.oldestAt)
  );
};
