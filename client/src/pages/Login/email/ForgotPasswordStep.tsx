import { zodResolver } from '@hookform/resolvers/zod';
import { emailOnlySchema } from '@lyra/shared';
import { TextInput } from '@oreydelman/myui/inputs';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { requestPasswordReset } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

import AuthFlowLayout from './AuthFlowLayout';
import PrimaryActionButton from './PrimaryActionButton';
import { EmailFlowActions } from './types';

const FORM_ID = 'forgot-form';

const ForgotPasswordStep = ({ state, update, goTo }: EmailFlowActions) => {
  const { t } = useTranslation('login');
  const [error, setError] = useState<AuthErrorInfo | null>(null);

  const form = useForm<{ email: string }>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: state.email },
    mode: 'onTouched',
  });

  const forgot = useMutation({
    mutationFn: requestPasswordReset,
    onSuccess: (sent, email) => {
      update({ email, code: '', password: '', resendAt: Date.now() + sent.resendInSeconds * 1000 });
      goTo('reset');
    },
    onError: err => setError(readAuthError(err)),
  });

  const submitEmail = ({ email }: { email: string }) => {
    setError(null);
    forgot.mutate(email);
  };

  return (
    <AuthFlowLayout
      title={t('forgot.title')}
      subtitle={t('forgot.subtitle')}
      onBack={() => goTo('signin')}
      footer={
        <PrimaryActionButton type="submit" form={FORM_ID} isPending={forgot.isPending}>
          {error ? t('errors.retry') : t('forgot.submit')}
        </PrimaryActionButton>
      }
    >
      <AuthErrorAlert error={error} />
      <FormProvider {...form}>
        <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(submitEmail)}>
          <TextInput
            name="email"
            label={t('fields.email')}
            type="email"
            autoComplete="email"
            onChange={event => update({ email: event.target.value })}
            slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'email' } }}
          />
        </form>
      </FormProvider>
    </AuthFlowLayout>
  );
};

export default ForgotPasswordStep;
