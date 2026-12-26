import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { Avatar, Link, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { startSignup, verifySignup } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import CodeInput, { CODE_LENGTH } from '@/components/features/auth/CodeInput';
import ResendCodeLine from '@/components/features/auth/ResendCodeLine';
import { waitForCodeSweep } from '@/components/features/auth/waitForCodeSweep';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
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
      header={
        <Avatar
          sx={{
            width: 64,
            height: 64,
            bgcolor: 'action.hover',
            color: 'primary.main',
            alignSelf: 'center',
          }}
        >
          <MailOutlineIcon />
        </Avatar>
      }
      subtitle={
        <Column component="span" spacing={0.5}>
          <span>{t('verify.sentTo')}</span>
          <Typography
            component="span"
            fontWeight={700}
            color="text.primary"
            dir="ltr"
            // Read left to right, but placed where the line above it starts.
            sx={{ overflowWrap: 'anywhere', alignSelf: 'flex-start' }}
          >
            {state.email}
          </Typography>
        </Column>
      }
      footer={
        <>
          <Typography variant="caption" color="text.secondary" textAlign="center">
            {t('verify.autoCheck')}
          </Typography>
          <PrimaryActionButton
            onClick={() => submitCode(state.code)}
            isPending={verify.isPending}
            disabled={state.code.length !== CODE_LENGTH}
          >
            {t('verify.submit')}
          </PrimaryActionButton>
        </>
      }
    >
      <Link
        component="button"
        type="button"
        onClick={() => goTo('signup')}
        sx={{ alignSelf: 'center' }}
      >
        {t('verify.changeEmail')}
      </Link>
      <CodeInput
        value={state.code}
        onChange={changeCode}
        onComplete={submitCode}
        hasError={!!error}
        disabled={verify.isPending}
        isAccepted={isAccepted}
        autoFocus
      />
      <AuthErrorAlert error={error} />
      <Typography variant="body2" color="text.secondary" textAlign="center">
        {t('verify.validFor')}
      </Typography>
      <ResendCodeLine
        resendAt={state.resendAt}
        onResend={() => resend.mutate()}
        isPending={resend.isPending}
      />
    </AuthFlowLayout>
  );
};

export default VerifyEmailStep;
