import { useState } from 'react';

import { useRecentActivity } from './useRecentActivity';

const GROUPS_PER_REVEAL = 10;

export const useVisibleActivity = (initialGroupCount: number) => {
  const { groups, hasNextPage, fetchNextPage, ...activity } = useRecentActivity();
  const [revealedGroupCount, setRevealedGroupCount] = useState(0);
  const visibleGroupCount = initialGroupCount + revealedGroupCount;

  const showMoreGroups = () => {
    const nextVisibleCount = visibleGroupCount + GROUPS_PER_REVEAL;

    setRevealedGroupCount(revealedGroupCount + GROUPS_PER_REVEAL);

    if (hasNextPage && groups.length <= nextVisibleCount) {
      fetchNextPage();
    }
  };

  return {
    ...activity,
    groups: groups.slice(0, visibleGroupCount),
    hasMoreGroups: groups.length > visibleGroupCount || hasNextPage,
    showMoreGroups,
  };
};
