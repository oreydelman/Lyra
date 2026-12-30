import type { SignupStep } from '@lyra/shared';

import { EmailFlowStep } from '@/pages/Login/email/types';
import { AuthMode } from '@/pages/Login/types';

interface LoginScreen {
  mode: AuthMode;
  flowStep: EmailFlowStep | null;
  hasSentCode: boolean;
}

export const findSignupStep = ({
  mode,
  flowStep,
  hasSentCode,
}: LoginScreen): SignupStep | null => {
  if (!flowStep) {
    return mode === 'signup' ? 'signup_viewed' : 'login_viewed';
  }

  if (flowStep === 'signup') {
    return 'email_chosen';
  }

  return flowStep === 'verify' && hasSentCode ? 'code_sent' : null;
};
