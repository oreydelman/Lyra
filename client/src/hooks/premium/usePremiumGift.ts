import { useEffect, useState } from 'react';

import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAuth } from '@/providers/AuthProvider';

const MAX_SAVE_RETRIES = 5;
const MAX_RETRY_DELAY_MS = 30_000;

const buildCompletedKey = (userId: string) => `lyra:premiumGiftCompleted:${userId}`;

export const usePremiumGift = () => {
  const { user, updateUser } = useAuth();
  const [completedUserId, setCompletedUserId] = useState<string | null>(null);
  const markSeen = useApiMutation<unknown, object>({
    method: 'patch',
    url: API_ROUTES.USERS_PREMIUM_GIFT,
    options: {
      retry: MAX_SAVE_RETRIES,
      retryDelay: attempt => Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS),
    },
  });

  const isUnseenOnServer = !!user?.isPremium && !user.premiumGiftSeenAt;
  const isCompletedHere =
    !!user && (completedUserId === user._id || !!localStorage.getItem(buildCompletedKey(user._id)));

  // A save that failed on an earlier visit is sent again, without showing the gift again.
  useEffect(() => {
    if (isUnseenOnServer && isCompletedHere && markSeen.isIdle) {
      markSeen.mutate({});
    }
  }, [isUnseenOnServer, isCompletedHere]);

  const complete = () => {
    if (!user) {
      return;
    }

    localStorage.setItem(buildCompletedKey(user._id), 'true');
    setCompletedUserId(user._id);
    markSeen.mutate({});
    updateUser({ ...user, premiumGiftSeenAt: new Date().toISOString() });
  };

  return { isOpen: isUnseenOnServer && !isCompletedHere, complete };
};
