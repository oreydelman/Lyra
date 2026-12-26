import { zodResolver } from '@hookform/resolvers/zod';
import { SignupStartDto, signupStartSchema, suggestNameFromEmail } from '@lyra/shared';
import { Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { startSignup } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import PasswordRuleHint from '@/components/features/auth/PasswordRuleHint';
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility';
import AuthSwitchLine from '@/pages/Login/AuthSwitchLine';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import { EmailFlowActions } from './types';
import { applyFieldErrors } from './useFieldErrors';

const FORM_ID = 'signup-form';

const SignupStep = ({ state, update, goTo, exitToStart }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const passwordProps = usePasswordVisibility();
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const hasEditedName = useRef(!!state.name && state.name !== suggestNameFromEmail(state.email));

  const form = useForm<SignupStartDto>({
    resolver: zodResolver(signupStartSchema),
    defaultValues: {
      email: state.email,
      name: state.name || suggestNameFromEmail(state.email),
      password: state.password,
    },
    mode: 'onTouched',
  });
  const password = form.watch('password') ?? '';

  const signup = useMutation({
    mutationFn: startSignup,
    onSuccess: (sent, dto) => {
      update({ ...dto, code: '', resendAt: Date.now() + sent.resendInSeconds * 1000 });
      goTo('verify');
    },
    onError: err => {
      const info = readAuthError(err);

      if (!applyFieldErrors(info, form.setError)) {
        setError(info);
      }
    },
  });

  const suggestName = (email: string) => {
    if (!hasEditedName.current) {
      form.setValue('name', suggestNameFromEmail(email));
    }
  };

  const submitSignup = (dto: SignupStartDto) => {
    setError(null);
    signup.mutate(dto);
  };

  return (
    <AuthFlowLayout
      title={t('signup.title')}
      subtitle={t('signup.subtitle')}
      onBack={exitToStart}
      footer={
        <>
          <Typography variant="caption" color="text.secondary">
            {t('signup.codeNote')}
          </Typography>
          <PrimaryActionButton type="submit" form={FORM_ID} isPending={signup.isPending}>
            {error?.code === 'EMAIL_SEND_FAILED' ? t('errors.retry') : t('signup.submit')}
          </PrimaryActionButton>
          <AuthSwitchLine
            align="start"
            prompt={t('signup.haveAccount')}
            linkLabel={t('signup.signIn')}
            onSwitch={() => goTo('signin')}
          />
        </>
      }
    >
      <FormProvider {...form}>
        <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(submitSignup)}>
          <Column spacing={2}>
            <TextInput
              name="email"
              label={t('fields.email')}
              type="email"
              autoComplete="email"
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'email' } }}
              onChange={event => {
                update({ email: event.target.value });
                suggestName(event.target.value);
              }}
            />
            <TextInput
              name="name"
              label={t('fields.name')}
              autoComplete="given-name"
              helperText={t('signup.nameHint')}
              onChange={event => {
                hasEditedName.current = true;
                update({ name: event.target.value });
              }}
            />
            <TextInput
              name="password"
              label={t('fields.password')}
              autoComplete="new-password"
              {...passwordProps}
            />
          </Column>
          <PasswordRuleHint password={password} />
        </form>
      </FormProvider>
      <AuthErrorAlert error={error} />
    </AuthFlowLayout>
  );
};

export default SignupStep;
