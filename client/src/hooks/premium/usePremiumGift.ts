import { useEffect, useState } from 'react';

import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAuth } from '@/providers/AuthProvider';
import { UserDto } from '@/types/User';

const MAX_SAVE_RETRIES = 5;
const MAX_RETRY_DELAY_MS = 30_000;

// Keyed per grant, so premium that is removed and given again shows the gift again on this device.
const buildCompletedKey = ({ _id, premiumGrantedAt }: UserDto) =>
  ['lyra:premiumGiftCompleted', _id, premiumGrantedAt].filter(Boolean).join(':');

export const usePremiumGift = () => {
  const { user, updateUser } = useAuth();
  const [completedKey, setCompletedKey] = useState<string | null>(null);
  const markSeen = useApiMutation<unknown, object>({
    method: 'patch',
    url: API_ROUTES.USERS_PREMIUM_GIFT,
    options: {
      retry: MAX_SAVE_RETRIES,
      retryDelay: attempt => Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS),
    },
  });

  const isUnseenOnServer = !!user?.isPremium && !user.premiumGiftSeenAt;
  const giftKey = user ? buildCompletedKey(user) : null;
  const isCompletedHere = !!giftKey && (completedKey === giftKey || !!localStorage.getItem(giftKey));

  // A save that failed on an earlier visit is sent again, without showing the gift again.
  useEffect(() => {
    if (isUnseenOnServer && isCompletedHere && markSeen.isIdle) {
      markSeen.mutate({});
    }
  }, [isUnseenOnServer, isCompletedHere]);

  const complete = () => {
    if (!user || !giftKey) {
      return;
    }

    localStorage.setItem(giftKey, 'true');
    setCompletedKey(giftKey);
    markSeen.mutate({});
    updateUser({ ...user, premiumGiftSeenAt: new Date().toISOString() });
  };

  return { isOpen: isUnseenOnServer && !isCompletedHere, complete };
};
