import { ImportFailureReason } from '@lyra/shared';
import { useCallback } from 'react';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';

export const useImportFailureTracking = () => {
  const { user } = useAuth();
  const hasConsent = user?.analyticsConsent === 'accepted';

  return useCallback(
    (reason: ImportFailureReason) => {
      if (!hasConsent) {
        return;
      }

      void api.post(API_ROUTES.ANALYTICS_IMPORT_FAILED, { reason }).catch(() => {});
    },
    [hasConsent]
  );
};
