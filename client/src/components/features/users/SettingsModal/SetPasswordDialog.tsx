import { zodResolver } from '@hookform/resolvers/zod';
import { authPasswordSchema } from '@lyra/shared';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { AppDialog } from '@oreydelman/myui/dialogs';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { requestSetPasswordCode, setPassword } from '@/api/passwordAuth';
import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import CodeInput, { CODE_LENGTH } from '@/components/features/auth/CodeInput';
import PasswordRuleHint from '@/components/features/auth/PasswordRuleHint';
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { AuthErrorInfo, readAuthError } from '@/utils/authErrors';

const FORM_ID = 'set-password-form';

const setPasswordFormSchema = z
  .object({ password: authPasswordSchema, confirmPassword: z.string() })
  .refine(values => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'auth.validation.passwordsDontMatch',
  });

type SetPasswordForm = z.infer<typeof setPasswordFormSchema>;

interface SetPasswordDialogProps {
  isOpen: boolean;
  closeDialog: () => void;
  isChange: boolean;
}

// A sign-in older than 10 minutes must prove the inbox with a code first; the server says when.
const SetPasswordDialog = ({ isOpen, closeDialog, isChange }: SetPasswordDialogProps) => {
  const { t } = useTranslation('user');
  const { user, updateUser } = useAuth();
  const { alertSuccess } = useSnackbar();
  const passwordProps = usePasswordVisibility();
  const confirmProps = usePasswordVisibility();
  const [error, setError] = useState<AuthErrorInfo | null>(null);
  const [isCodeNeeded, setIsCodeNeeded] = useState(false);
  const [code, setCode] = useState('');

  const form = useForm<SetPasswordForm>({
    resolver: zodResolver(setPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
    mode: 'onTouched',
  });
  const password = form.watch('password') ?? '';

  const sendCode = useMutation({
    mutationFn: requestSetPasswordCode,
    onSuccess: () => setIsCodeNeeded(true),
    onError: err => setError(readAuthError(err)),
  });

  const save = useMutation({
    mutationFn: setPassword,
    onSuccess: ({ user: updated }) => {
      updateUser(updated);
      alertSuccess(t('settingsModal.security.saved'));
      closeDialog();
    },
    onError: err => {
      const info = readAuthError(err);

      if (info.code === 'RECENT_LOGIN_REQUIRED') {
        sendCode.mutate();
        return;
      }

      info.fields.forEach(({ field, rule }) => {
        form.setError(field as keyof SetPasswordForm, { type: 'server', message: rule });
      });

      if (info.fields.length === 0) {
        setError(info);
      }

      setCode('');
    },
  });

  const submitPassword = ({ password: newPassword }: SetPasswordForm) => {
    setError(null);
    save.mutate(isCodeNeeded ? { password: newPassword, code } : { password: newPassword });
  };

  const isSaveDisabled = isCodeNeeded && code.length !== CODE_LENGTH;

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={
        isChange ? t('settingsModal.security.changeTitle') : t('settingsModal.security.sheetTitle')
      }
    >
      <DialogContent>
        <Column spacing={2}>
          {!isChange && (
            <Typography variant="body2" color="text.secondary">
              {t('settingsModal.security.sheetSubtitle')}
            </Typography>
          )}
          <AuthErrorAlert error={error} />
          <FormProvider {...form}>
            <form id={FORM_ID} noValidate onSubmit={form.handleSubmit(submitPassword)}>
              <Column spacing={2}>
                <TextInput
                  name="password"
                  label={t('login:fields.newPassword')}
                  autoComplete="new-password"
                  {...passwordProps}
                />
                <PasswordRuleHint password={password} />
                <TextInput
                  name="confirmPassword"
                  label={t('login:fields.confirmPassword')}
                  autoComplete="new-password"
                  {...confirmProps}
                />
              </Column>
            </form>
          </FormProvider>
          {isCodeNeeded && (
            <Column spacing={1.5}>
              <Typography variant="body2" color="text.secondary">
                {t('settingsModal.security.codeNeeded', { email: user?.email })}
              </Typography>
              <CodeInput value={code} onChange={setCode} hasError={!!error} autoFocus />
            </Column>
          )}
        </Column>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeDialog} disabled={save.isPending}>
          {t('settingsModal.security.cancel')}
        </Button>
        <Button
          type="submit"
          form={FORM_ID}
          variant="contained"
          disabled={save.isPending || sendCode.isPending || isSaveDisabled}
          aria-busy={save.isPending}
        >
          {t('settingsModal.security.save')}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

export default SetPasswordDialog;
