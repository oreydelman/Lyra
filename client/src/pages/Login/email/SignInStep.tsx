import { zodResolver } from '@hookform/resolvers/zod';
import { PasswordLoginDto, passwordLoginSchema } from '@lyra/shared';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { Link } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { loginWithPassword } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import IconText from '@/components/shared/ui/IconText';
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility';
import AuthSwitchLine from '@/pages/Login/AuthSwitchLine';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import SignedUpWithGoogleCard from './SignedUpWithGoogleCard';
import { EmailFlowActions } from './types';

const FORM_ID = 'signin-form';

const SignInStep = ({ state, update, goTo, exitToStart, finishSignIn }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const passwordProps = usePasswordVisibility();
  const [error, setError] = useState<AuthErrorInfo | null>(null);

  const form = useForm<PasswordLoginDto>({
    resolver: zodResolver(passwordLoginSchema),
    defaultValues: { email: state.email, password: '' },
    mode: 'onTouched',
  });

  const login = useMutation({
    mutationFn: loginWithPassword,
    onSuccess: finishSignIn,
    onError: err => setError(readAuthError(err)),
  });

  const submitLogin = (dto: PasswordLoginDto) => {
    setError(null);
    login.mutate(dto);
  };

  const hasFailedCredentials = error?.code === 'INVALID_CREDENTIALS';
  // One message for wrong email, wrong password and Google-only accounts, so nothing is revealed.
  const failedPasswordProps = {
    error: true,
    helperText: (
      <IconText icon={<ErrorOutlineIcon fontSize="small" />} role="alert">
        {t('signin.invalid')}
      </IconText>
    ),
    slotProps: { formHelperText: { component: 'div' as const } },
  };

  return (
    <AuthFlowLayout
      title={t('signin.title')}
      subtitle={t('signin.subtitle')}
      onBack={exitToStart}
      footer={
        <>
          <PrimaryActionButton type="submit" form={FORM_ID} isPending={login.isPending}>
            {error?.code === 'NETWORK' ? t('errors.retry') : t('signin.submit')}
          </PrimaryActionButton>
          <AuthSwitchLine
            align="start"
            prompt={t('signin.noAccount')}
            linkLabel={t('signin.signUp')}
            onSwitch={() => goTo('signup')}
          />
        </>
      }
    >
      <FormProvider {...form}>
        <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(submitLogin)}>
          <Column spacing={2}>
            <TextInput
              name="email"
              label={t('fields.email')}
              type="email"
              autoComplete="username"
              onChange={event => update({ email: event.target.value })}
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'email' } }}
            />
            <TextInput
              name="password"
              label={t('fields.password')}
              autoComplete="current-password"
              {...passwordProps}
              {...(hasFailedCredentials && failedPasswordProps)}
            />
          </Column>
        </form>
      </FormProvider>
      {!hasFailedCredentials && <AuthErrorAlert error={error} />}
      <Link
        component="button"
        type="button"
        onClick={() => goTo('forgot')}
        sx={{ alignSelf: 'flex-start', fontWeight: 700 }}
      >
        {t('signin.forgot')}
      </Link>
      {hasFailedCredentials && <SignedUpWithGoogleCard onSignInWithGoogle={exitToStart} />}
    </AuthFlowLayout>
  );
};

export default SignInStep;
