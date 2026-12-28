import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { startOpening } from '@/pages/Overview/opening/startOpening';
import { useRecentRowLimit } from '@/pages/Overview/RecentTransactions/useRecentRowCount';
import { useAuth } from '@/providers/AuthProvider';

// `isLoadingUser` is only true while a stored session is being opened, never after a sign-in.
export const useStartOpening = () => {
  const { user, isLoadingUser } = useAuth();
  const queryClient = useQueryClient();
  const recentRowLimit = useRecentRowLimit();
  const isOpening = isLoadingUser && !!user;
  const hasCompletedOnboarding = !!user?.hasCompletedOnboarding;

  useEffect(() => {
    if (isOpening) {
      startOpening(queryClient, { hasCompletedOnboarding, recentRowLimit });
    }
  }, [isOpening, queryClient, hasCompletedOnboarding, recentRowLimit]);
};
