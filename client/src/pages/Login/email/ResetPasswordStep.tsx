import { zodResolver } from '@hookform/resolvers/zod';
import { authPasswordSchema } from '@lyra/shared';
import { Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { requestPasswordReset, resetPassword } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import CodeInput, { CODE_LENGTH } from '@/components/features/auth/CodeInput';
import PasswordRuleHint from '@/components/features/auth/PasswordRuleHint';
import ResendCodeLine from '@/components/features/auth/ResendCodeLine';
import { waitForCodeSweep } from '@/components/features/auth/waitForCodeSweep';
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import { EmailFlowActions } from './types';
import { applyFieldErrors } from './useFieldErrors';

const FORM_ID = 'reset-form';
const passwordFormSchema = z.object({ password: authPasswordSchema });

const ResetPasswordStep = ({ state, update, goTo, finishSignIn }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const passwordProps = usePasswordVisibility();
  const [error, setError] = useState<AuthErrorInfo | null>(null);

  const form = useForm<{ password: string }>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { password: '' },
    mode: 'onTouched',
  });
  const password = form.watch('password') ?? '';

  const [isAccepted, setIsAccepted] = useState(false);

  const reset = useMutation({
    mutationFn: resetPassword,
    onSuccess: async result => {
      setIsAccepted(true);
      await waitForCodeSweep();
      finishSignIn(result);
    },
    onError: err => {
      const info = readAuthError(err);

      if (!applyFieldErrors(info, form.setError)) {
        setError(info);
      }

      if (info.code === 'INVALID_CODE' || info.code === 'TOO_MANY_ATTEMPTS') {
        update({ code: '' });
      }
    },
  });

  const resend = useMutation({
    mutationFn: () => requestPasswordReset(state.email),
    onSuccess: sent => {
      setError(null);
      update({ code: '', resendAt: Date.now() + sent.resendInSeconds * 1000 });
    },
    onError: err => setError(readAuthError(err)),
  });

  const submitReset = ({ password: newPassword }: { password: string }) => {
    setError(null);
    reset.mutate({ email: state.email, code: state.code, password: newPassword });
  };

  return (
    <AuthFlowLayout
      title={t('reset.title')}
      subtitle={
        <Column component="span" spacing={0.5}>
          <span>{t('reset.sentIfExists')}</span>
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
      onBack={() => goTo('forgot')}
      footer={
        <PrimaryActionButton
          type="submit"
          form={FORM_ID}
          isPending={reset.isPending}
          disabled={state.code.length !== CODE_LENGTH}
        >
          {t('reset.submit')}
        </PrimaryActionButton>
      }
    >
      <CodeInput
        value={state.code}
        onChange={code => update({ code })}
        hasError={!!error}
        isAccepted={isAccepted}
        autoFocus
      />
      <AuthErrorAlert error={error} />
      <ResendCodeLine
        resendAt={state.resendAt}
        onResend={() => resend.mutate()}
        isPending={resend.isPending}
      />
      <FormProvider {...form}>
        <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(submitReset)}>
          <TextInput
            name="password"
            label={t('fields.newPassword')}
            autoComplete="new-password"
            {...passwordProps}
          />
          <PasswordRuleHint password={password} />
        </form>
      </FormProvider>
    </AuthFlowLayout>
  );
};

export default ResetPasswordStep;
