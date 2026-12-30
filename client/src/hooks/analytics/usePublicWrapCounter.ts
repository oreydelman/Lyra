import type { PublicWrapStep } from '@lyra/shared';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';
import { UserDto } from '@/types/User';
import { isExcludedEmail } from '@/utils/excludedEmails';
import { isAutomatedBrowser } from '@/utils/isAutomatedBrowser';

interface SignIn {
  user: Pick<UserDto, 'email' | 'analyticsConsent'>;
  showTerms: boolean;
}

/** Counts a step on the public wrap page. It sends the step's name only, never who or what file. */
export const usePublicWrapCounter = () => {
  const { user } = useAuth();
  const isCounted =
    !isAutomatedBrowser() &&
    (!user || (user.analyticsConsent === 'accepted' && !isExcludedEmail(user.email)));

  return (step: PublicWrapStep) => {
    if (isCounted) {
      sendPublicWrapStep(step);
    }
  };
};

/** Terms are accepted once, right after signing up, so being asked for them means a new account. */
export const countYearWrapSignIn = ({ user, showTerms }: SignIn) => {
  if (!isExcludedEmail(user.email) && user.analyticsConsent !== 'rejected') {
    sendPublicWrapStep(showTerms ? 'signed_up' : 'logged_in');
  }
};

const sendPublicWrapStep = (step: PublicWrapStep) => {
  void api.post(API_ROUTES.PUBLIC_YEAR_WRAP_STEPS, { step }).catch(() => {});
};
