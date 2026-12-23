import { FirstTransactionEntry } from '@lyra/shared';
import { useEffect } from 'react';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';

// The server decides whether this is really the person's first; this only keeps it to one
// request per person per page load, however often the form opens.
const sentForUsers = new Set<string>();

export const useFirstTransactionStartedTracking = (entry: FirstTransactionEntry, isStarted: boolean) => {
  const { user } = useAuth();
  const userId = user?._id;
  const hasConsent = user?.analyticsConsent === 'accepted';

  useEffect(() => {
    if (!isStarted || !hasConsent || !userId || sentForUsers.has(userId)) {
      return;
    }

    sentForUsers.add(userId);
    void api.post(API_ROUTES.ANALYTICS_FIRST_TRANSACTION_STARTED, { entry }).catch(() => {});
  }, [entry, isStarted, hasConsent, userId]);
};
