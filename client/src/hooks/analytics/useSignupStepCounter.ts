import type { SignupStep } from '@lyra/shared';
import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';
import { UserDto } from '@/types/User';
import { isExcludedEmail } from '@/utils/excludedEmails';
import { isAutomatedBrowser } from '@/utils/isAutomatedBrowser';
import { readSignupChannel, readSignupSource } from '@/utils/signupSource';
import { detectVisitChannel } from '@/utils/visitChannel';

interface SignIn {
  user: Pick<UserDto, 'email' | 'analyticsConsent'>;
  showTerms: boolean;
}

/** Counts how far a visitor gets on the sign-up and login pages, each step once per visit. */
export const useSignupStepCounter = (screenStep: SignupStep | null) => {
  const { user, isLoadingUser } = useAuth();
  const [searchParams] = useSearchParams();
  const counted = useRef(new Set<SignupStep>());
  const isGuest = !user && !isLoadingUser;

  const countStep = (step: SignupStep) => {
    if (counted.current.has(step) || isAutomatedBrowser()) {
      return;
    }

    counted.current.add(step);
    void api
      .post(API_ROUTES.PUBLIC_SIGNUP_STEPS, {
        step,
        source: readSignupSource(searchParams),
        channel: readSignupChannel(searchParams) ?? detectVisitChannel(),
      })
      .catch(() => {});
  };

  // Terms are accepted once, right after signing up, so being asked for them means a new account.
  const countSignIn = ({ user: signedIn, showTerms }: SignIn) => {
    if (!isExcludedEmail(signedIn.email) && signedIn.analyticsConsent !== 'rejected') {
      countStep(showTerms ? 'signed_up' : 'logged_in');
    }
  };

  useEffect(() => {
    if (isGuest && screenStep) {
      countStep(screenStep);
    }
  }, [isGuest, screenStep]);

  return { countStep, countSignIn };
};
