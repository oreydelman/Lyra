import type { YearWrapEntry, YearWrapStep } from '@lyra/shared';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';

export const useYearWrapTracking = () => {
  const { user } = useAuth();
  const hasConsent = user?.analyticsConsent === 'accepted';

  return (step: YearWrapStep, entry: YearWrapEntry) => {
    if (!hasConsent) {
      return;
    }

    void api.post(API_ROUTES.ANALYTICS_YEAR_WRAP, { step, entry }).catch(() => {});
  };
};
