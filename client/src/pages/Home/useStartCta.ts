import { useTranslation } from 'react-i18next';

import { ROUTES } from '@/constants/Routes';
import { useSignupHref } from '@/hooks/analytics/useSignupHref';
import { useAuth } from '@/providers/AuthProvider';

// Every "open an account" button on the public site: a signed-in visitor gets the app instead.
export const useStartCta = (signupLabelKey: string) => {
  const { t } = useTranslation('home');
  const { user } = useAuth();
  const buildSignupHref = useSignupHref();

  return user
    ? { href: ROUTES.OVERVIEW_URL, label: t('goToApp') }
    : { href: buildSignupHref(ROUTES.SIGNUP_URL), label: t(signupLabelKey) };
};
