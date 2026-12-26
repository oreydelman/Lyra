import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { startSignup, verifySignup } from '@/api/passwordAuth';
import CodeErrorLine from '@/components/features/auth/CodeErrorLine';
import CodeInput, { CODE_LENGTH } from '@/components/features/auth/CodeInput';
import ResendCodeLine from '@/components/features/auth/ResendCodeLine';
import { waitForCodeSweep } from '@/components/features/auth/waitForCodeSweep';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';
import { isWrongCodeError } from '@/utils/isWrongCodeError';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import SentToEmail from './SentToEmail';
import { EmailFlowActions } from './types';

const VerifyEmailStep = ({ state, update, goTo, finishSignIn }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const [error, setError] = useState<AuthErrorInfo | null>(null);

  const [isAccepted, setIsAccepted] = useState(false);

  const verify = useMutation({
    mutationFn: verifySignup,
    onSuccess: async result => {
      setIsAccepted(true);
      await waitForCodeSweep();

      if (result.status === 'signed_in') {
        finishSignIn(result);
        return;
      }

      update({ existingAccount: result });
      goTo('existing');
    },
    onError: err => {
      setError(readAuthError(err));
      update({ code: '' });
    },
  });

  const resend = useMutation({
    mutationFn: () =>
      startSignup({ email: state.email, name: state.name, password: state.password }),
    onSuccess: sent => {
      setError(null);
      update({ code: '', resendAt: Date.now() + sent.resendInSeconds * 1000 });
    },
    onError: err => setError(readAuthError(err)),
  });

  const submitCode = (code: string) => {
    if (code.length !== CODE_LENGTH || verify.isPending) {
      return;
    }

    setError(null);
    verify.mutate({ email: state.email, code });
  };

  const changeCode = (code: string) => {
    update({ code });

    if (error) {
      setError(null);
    }
  };

  return (
    <AuthFlowLayout
      title={t('verify.title')}
      onBack={() => goTo('signup')}
      subtitle={
        <SentToEmail
          lead={t('verify.sentTo')}
          email={state.email}
          changeLabel={t('verify.changeEmail')}
          onChangeEmail={() => goTo('signup')}
        />
      }
      footer={
        <PrimaryActionButton
          onClick={() => submitCode(state.code)}
          isPending={verify.isPending}
          disabled={state.code.length !== CODE_LENGTH}
        >
          {t('verify.submit')}
        </PrimaryActionButton>
      }
    >
      <CodeInput
        value={state.code}
        onChange={changeCode}
        onComplete={submitCode}
        hasError={isWrongCodeError(error)}
        disabled={verify.isPending}
        isAccepted={isAccepted}
        autoFocus
      />
      <CodeErrorLine error={error} />
      <ResendCodeLine
        resendAt={state.resendAt}
        onResend={() => resend.mutate()}
        isPending={resend.isPending}
      />
    </AuthFlowLayout>
  );
};

export default VerifyEmailStep;
