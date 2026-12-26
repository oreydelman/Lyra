import { Button, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { FormProvider } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import AuthErrorAlert from '@/components/features/auth/AuthErrorAlert';
import CodeInput from '@/components/features/auth/CodeInput';
import PasswordRuleHint from '@/components/features/auth/PasswordRuleHint';
import ResendCodeLine from '@/components/features/auth/ResendCodeLine';
import { useSetPassword } from '@/components/features/users/SettingsModal/hooks/useSetPassword';
import {
  getPasswordActionStyle,
  getPasswordBodyPadding,
  getPasswordFormStyle,
} from '@/components/features/users/SettingsModal/styles';
import { usePasswordVisibility } from '@/hooks/auth/usePasswordVisibility';
import { useAuth } from '@/providers/AuthProvider';

interface SetPasswordFormProps {
  onSaved: () => void;
  isFullPage?: boolean;
}

const SetPasswordForm = ({ onSaved, isFullPage = false }: SetPasswordFormProps) => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const passwordProps = usePasswordVisibility();
  const confirmProps = usePasswordVisibility();
  const {
    form,
    submitPassword,
    error,
    isCodeNeeded,
    code,
    setCode,
    resendAt,
    resendCode,
    isResending,
    isAccepted,
    isSaving,
    isSaveDisabled,
  } = useSetPassword(onSaved);

  return (
    <FormProvider {...form}>
      <Column
        component="form"
        onSubmit={form.handleSubmit(submitPassword)}
        sx={getPasswordFormStyle(isFullPage)}
      >
        <ScrollableColumn
          spacing={2}
          sx={{ flex: 1, minHeight: 0, ...getPasswordBodyPadding(isFullPage) }}
        >
          {!user?.hasPassword && (
            <Typography variant="body2" color="text.secondary">
              {t('settingsModal.security.sheetSubtitle')}
            </Typography>
          )}
          <Column spacing={2} sx={{ pt: 1 }}>
            <TextInput
              name="password"
              label={t('login:fields.newPassword')}
              autoComplete="new-password"
              {...passwordProps}
            />
            <PasswordRuleHint password={form.watch('password')} />
            <TextInput
              name="confirmPassword"
              label={t('login:fields.confirmPassword')}
              autoComplete="new-password"
              {...confirmProps}
            />
          </Column>
          {isCodeNeeded && (
            <Column spacing={1.5}>
              <Typography variant="body2" color="text.secondary">
                {t('settingsModal.security.codeNeeded', { email: user?.email })}
              </Typography>
              <CodeInput
                value={code}
                onChange={setCode}
                hasError={!!error}
                isAccepted={isAccepted}
                autoFocus
              />
            </Column>
          )}
          <AuthErrorAlert error={error} />
          {isCodeNeeded && (
            <ResendCodeLine resendAt={resendAt} onResend={resendCode} isPending={isResending} />
          )}
        </ScrollableColumn>
        <Column sx={getPasswordActionStyle(isFullPage)}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSaveDisabled}
            aria-busy={isSaving}
          >
            {t('settingsModal.security.save')}
          </Button>
        </Column>
      </Column>
    </FormProvider>
  );
};

export default SetPasswordForm;
