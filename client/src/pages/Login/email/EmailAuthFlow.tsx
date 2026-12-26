import { Dispatch, SetStateAction } from 'react';

import { SignedInDto } from '@/api/passwordAuth';

import ExistingAccountStep from './ExistingAccountStep';
import ForgotPasswordStep from './ForgotPasswordStep';
import ResetPasswordStep from './ResetPasswordStep';
import SignInStep from './SignInStep';
import SignupStep from './SignupStep';
import { EmailFlowActions, EmailFlowState, EmailFlowStep, EMPTY_FLOW_STATE } from './types';
import VerifyEmailStep from './VerifyEmailStep';

interface EmailAuthFlowProps {
  step: EmailFlowStep;
  // The page owns what was typed, so it survives moving between sign up and sign in.
  state: EmailFlowState;
  setState: Dispatch<SetStateAction<EmailFlowState>>;
  goTo: (step: EmailFlowStep) => void;
  exitToStart: () => void;
  onSignedIn: (session: SignedInDto) => void;
}

// Steps that only make sense after an earlier one; after a reload they fall back to it.
const fallbackStep = (step: EmailFlowStep, state: EmailFlowState): EmailFlowStep => {
  if (step === 'verify' && !state.password) {
    return 'signup';
  }

  if (step === 'existing' && !state.existingAccount) {
    return 'signup';
  }

  if (step === 'reset' && !state.email) {
    return 'forgot';
  }

  return step;
};

const EmailAuthFlow = ({
  step,
  state,
  setState,
  goTo,
  exitToStart,
  onSignedIn,
}: EmailAuthFlowProps) => {
  const actions: EmailFlowActions = {
    state,
    update: patch => setState(previous => ({ ...previous, ...patch })),
    goTo,
    exitToStart,
    finishSignIn: session => {
      setState(EMPTY_FLOW_STATE);
      onSignedIn(session);
    },
  };

  switch (fallbackStep(step, state)) {
    case 'signin':
      return <SignInStep {...actions} />;
    case 'signup':
      return <SignupStep {...actions} />;
    case 'verify':
      return <VerifyEmailStep {...actions} />;
    case 'existing':
      return <ExistingAccountStep {...actions} />;
    case 'forgot':
      return <ForgotPasswordStep {...actions} />;
    case 'reset':
      return <ResetPasswordStep {...actions} />;
  }
};

export default EmailAuthFlow;
