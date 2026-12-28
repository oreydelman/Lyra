import { useTranslation } from 'react-i18next';

import { useAuth } from '@/providers/AuthProvider';

export const usePasswordTitle = () => {
  const { t } = useTranslation('user');
  const { user } = useAuth();

  return user?.hasPassword
    ? t('settingsModal.security.changeTitle')
    : t('settingsModal.security.sheetTitle');
};
