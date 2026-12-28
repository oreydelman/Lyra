import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { UserDto } from '@/types/User';

export const useUpdateAnalyticsConsent = () => {
  const { t } = useTranslation('user');
  const { user, updateUser } = useAuth();
  const { alertError } = useSnackbar();

  return useApiMutation<UserDto, { analyticsConsent: 'accepted' | 'rejected' }>({
    method: 'patch',
    url: API_ROUTES.USERS_CONSENT,
    queryKeysToInvalidate: [queryKeys.user()],
    options: {
      onMutate: ({ analyticsConsent }) => {
        const previousUser = user;

        if (user) {
          updateUser({ ...user, analyticsConsent });
        }

        return { previousUser };
      },
      onError: (_, __, context) => {
        const ctx = context as { previousUser: UserDto | null };

        if (ctx?.previousUser) {
          updateUser(ctx.previousUser);
        }

        alertError(t('settingsModal.updateError'));
      },
    },
  });
};
