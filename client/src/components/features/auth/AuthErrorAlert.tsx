import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { AuthErrorInfo, formatWait } from '@/utils/authErrors';

interface AuthErrorAlertProps {
  error: AuthErrorInfo | null;
  overrideMessage?: string;
}

const KNOWN_CODES = new Set([
  'INVALID_CODE',
  'TOO_MANY_ATTEMPTS',
  'RATE_LIMITED',
  'EMAIL_SEND_FAILED',
  'NETWORK',
  'GOOGLE_EMAIL_NOT_VERIFIED',
]);

export const useAuthErrorMessage = () => {
  const { t } = useTranslation('login');

  return (error: AuthErrorInfo) => {
    if (error.code === 'INVALID_CODE' && error.attemptsLeft !== undefined) {
      return t('errors.INVALID_CODE_LEFT', { count: error.attemptsLeft });
    }

    if (error.code === 'RATE_LIMITED') {
      return t('errors.RATE_LIMITED', { time: formatWait(error.retryAfterSeconds ?? 60) });
    }

    return KNOWN_CODES.has(error.code) ? t(`errors.${error.code}`) : t('errors.GENERIC');
  };
};

const AuthErrorAlert = ({ error, overrideMessage }: AuthErrorAlertProps) => {
  const messageFor = useAuthErrorMessage();

  if (!error) {
    return null;
  }

  return (
    <Alert severity="error" role="alert" sx={{ borderRadius: 3 }}>
      {overrideMessage ?? messageFor(error)}
    </Alert>
  );
};

export default AuthErrorAlert;
