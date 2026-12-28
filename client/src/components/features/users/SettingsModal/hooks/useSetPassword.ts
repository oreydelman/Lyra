import { zodResolver } from '@hookform/resolvers/zod';
import { authPasswordSchema } from '@lyra/shared';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { requestSetPasswordCode, setPassword } from '@/api/passwordAuth';
import { CODE_LENGTH } from '@/components/features/auth/CodeInput';
import { waitForCodeSweep } from '@/components/features/auth/waitForCodeSweep';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

const setPasswordFormSchema = z
  .object({ password: authPasswordSchema, confirmPassword: z.string() })
  .refine(values => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'auth.validation.passwordsDontMatch',
  });

const RESEND_COOLDOWN_SECONDS = 60;

type SetPasswordValues = z.infer<typeof setPasswordFormSchema>;

// A sign-in older than 10 minutes must prove the inbox with a code first; the server says when.
export const useSetPassword = (onSaved: () => void) => {
  const { t } = useTranslation('user');
  const { updateUser } = useAuth();
  const { alertSuccess } = useSnackbar();
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const [isCodeNeeded, setIsCodeNeeded] = useState(false);
  const [code, setCode] = useState('');
  const [resendAt, setResendAt] = useState<number | null>(null);
  const [isAccepted, setIsAccepted] = useState(false);

  const form = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  const sendCode = useMutation({
    mutationFn: requestSetPasswordCode,
    onSuccess: ({ resendInSeconds }) => {
      setIsCodeNeeded(true);
      setResendAt(Date.now() + resendInSeconds * 1000);
      setError(null);
      setCode('');
    },
    onError: err => {
      const info = readAuthError(err);
      const waitSeconds = info.retryAfterSeconds ?? 0;

      // Refused during the short cooldown means a code went out moments ago and still works.
      if (info.code === 'RATE_LIMITED' && waitSeconds <= RESEND_COOLDOWN_SECONDS) {
        setIsCodeNeeded(true);
        setResendAt(Date.now() + waitSeconds * 1000);

        return;
      }

      setError(info);
    },
  });

  const save = useMutation({
    mutationFn: setPassword,
    onSuccess: async ({ user: updated }) => {
      if (isCodeNeeded) {
        setIsAccepted(true);
        await waitForCodeSweep();
      }

      updateUser(updated);
      alertSuccess(t('settingsModal.security.saved'));
      onSaved();
    },
    onError: err => {
      const info = readAuthError(err);

      if (info.code === 'RECENT_LOGIN_REQUIRED') {
        sendCode.mutate();

        return;
      }

      info.fields.forEach(({ field, rule }) => {
        form.setError(field as keyof SetPasswordValues, { type: 'server', message: rule });
      });

      if (info.fields.length === 0) {
        setError(info);
      }

      setCode('');
    },
  });

  const submitPassword = ({ password }: SetPasswordValues) => {
    setError(null);
    save.mutate(isCodeNeeded ? { password, code } : { password });
  };

  const isSaveDisabled =
    save.isPending || sendCode.isPending || (isCodeNeeded && code.length !== CODE_LENGTH);

  return {
    form,
    submitPassword,
    error,
    isCodeNeeded,
    code,
    setCode,
    resendAt,
    resendCode: () => sendCode.mutate(),
    isResending: sendCode.isPending,
    isAccepted,
    isSaving: save.isPending,
    isSaveDisabled,
  };
};
