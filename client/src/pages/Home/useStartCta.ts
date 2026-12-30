import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';
import { addSignupSource } from '@/utils/signupSource';

// Every "open an account" button on the public site: a signed-in visitor gets the app instead.
export const useStartCta = (signupLabelKey: string) => {
  const { t } = useTranslation('home');
  const { user } = useAuth();
  const { pathname } = useLocation();

  return user
    ? { href: ROUTES.OVERVIEW_URL, label: t('goToApp') }
    : { href: addSignupSource(ROUTES.SIGNUP_URL, pathname), label: t(signupLabelKey) };
};
