import { CredentialResponse } from '@react-oauth/google';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { SignedInDto } from '@/api/passwordAuth';
import { ROUTES } from '@/constants/Routes';
import { countYearWrapSignIn } from '@/hooks/analytics/usePublicWrapCounter';
import { useSignupStepCounter } from '@/hooks/analytics/useSignupStepCounter';
import EmailAuthFlow from '@/pages/Login/email/EmailAuthFlow';
import { EMAIL_FLOW_STEPS, EmailFlowStep, EMPTY_FLOW_STATE } from '@/pages/Login/email/types';
import { findSignupStep } from '@/pages/Login/findSignupStep';
import AuthStartScreen from '@/pages/Login/start/AuthStartScreen';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { isSafeInternalPath } from '@/utils/authUrls';
import { isFromYearWrap } from '@/utils/signupSource';

const SIGNUP_STEPS: EmailFlowStep[] = ['signup', 'verify', 'existing'];

const readFlowStep = (value: string | null): EmailFlowStep | null =>
  EMAIL_FLOW_STEPS.includes(value as EmailFlowStep) ? (value as EmailFlowStep) : null;

// Serves both /signup and /login. It stays mounted between them, so what was typed comes along.
const LoginPage = () => {
  const { user, loginWithGoogle, startSession } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation('login');
  const { alertError } = useSnackbar();
  const [flowState, setFlowState] = useState(EMPTY_FLOW_STATE);

  const mode = pathname === ROUTES.SIGNUP_URL ? 'signup' : 'signin';
  const nextParam = searchParams.get('next');
  const postLoginTarget = isSafeInternalPath(nextParam) ? nextParam : ROUTES.OVERVIEW_URL;
  const flowStep = readFlowStep(searchParams.get('flow'));
  const { countStep, countSignIn: countSignupSignIn } = useSignupStepCounter(
    findSignupStep({ mode, flowStep, hasSentCode: !!flowState.password })
  );

  // Each step is a history entry, so the phone's back button walks back through the flow.
  const openScreen = (path: string, step: EmailFlowStep | null) => {
    const params = new URLSearchParams(searchParams);

    if (step) {
      params.set('flow', step);
    } else {
      params.delete('flow');
    }

    navigate({ pathname: path, search: params.toString() });
  };

  const goToFlowStep = (step: EmailFlowStep) => {
    openScreen(SIGNUP_STEPS.includes(step) ? ROUTES.SIGNUP_URL : ROUTES.LOGIN_URL, step);
  };

  const countSignIn = (session: Pick<SignedInDto, 'user' | 'showTerms'>) => {
    countSignupSignIn(session);

    if (isFromYearWrap(searchParams)) {
      countYearWrapSignIn(session);
    }
  };

  const finishEmailSignIn = (session: SignedInDto) => {
    startSession(session);
    countSignIn(session);
    navigate(postLoginTarget, { replace: true });
  };

  const finishGoogleSignIn = async ({ credential }: CredentialResponse) => {
    if (!credential) {
      return;
    }

    try {
      countSignIn(await loginWithGoogle(credential));
      navigate(postLoginTarget);
    } catch (err) {
      console.error('Google login failed:', err);
    }
  };

  if (user) {
    return <Navigate to={postLoginTarget} replace />;
  }

  if (flowStep) {
    return (
      <EmailAuthFlow
        step={flowStep}
        state={flowState}
        setState={setFlowState}
        goTo={goToFlowStep}
        exitToStart={() => openScreen(pathname, null)}
        onSignedIn={finishEmailSignIn}
      />
    );
  }

  return (
    <AuthStartScreen
      mode={mode}
      onGoogleCredential={finishGoogleSignIn}
      onGoogleError={() => alertError(t('errors.googleFailed'))}
      onGoogleOpen={() => {
        if (mode === 'signup') {
          countStep('google_chosen');
        }
      }}
      onContinueWithEmail={() => goToFlowStep(mode)}
      onSwitchMode={() =>
        openScreen(mode === 'signup' ? ROUTES.LOGIN_URL : ROUTES.SIGNUP_URL, null)
      }
      onLeave={() => navigate(ROUTES.HOME_URL)}
    />
  );
};

export default LoginPage;
