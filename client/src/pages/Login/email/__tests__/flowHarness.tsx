import { AxiosError, AxiosHeaders } from 'axios';
import { useState } from 'react';

import { SignedInDto } from '@/api/passwordAuth';
import EmailAuthFlow from '@/pages/Login/email/EmailAuthFlow';
import { EmailFlowStep,EMPTY_FLOW_STATE } from '@/pages/Login/email/types';

interface HarnessProps {
  initialStep: EmailFlowStep;
  onSignedIn?: (session: unknown) => void;
  onExit?: () => void;
}

/** The email flow with its step kept in state, as the login page keeps it in the address. */
export const FlowHarness = ({
  initialStep,
  onSignedIn = () => {},
  onExit = () => {},
}: HarnessProps) => {
  const [step, setStep] = useState<EmailFlowStep>(initialStep);
  const [state, setState] = useState(EMPTY_FLOW_STATE);

  return (
    <>
      <output data-testid="step">{step}</output>
      <EmailAuthFlow
        step={step}
        state={state}
        setState={setState}
        goTo={setStep}
        exitToStart={onExit}
        onSignedIn={onSignedIn}
      />
    </>
  );
};

/** An error shaped like the API's answer for `code`, as axios hands it to the screens. */
export const apiError = (status: number, code: string, details?: object) =>
  new AxiosError('request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { success: false, error: code, ...(details ? { details } : {}) },
  });

export const networkError = () => new AxiosError('Network Error', 'ERR_NETWORK');

export const signedIn = {
  status: 'signed_in',
  token: 'token',
  user: { _id: 'u1', email: 'or@example.com', name: 'Or', hasPassword: true },
  showTerms: false,
} as unknown as SignedInDto;
