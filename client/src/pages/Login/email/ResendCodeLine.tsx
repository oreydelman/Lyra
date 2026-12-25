import { Link, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useCountdown } from '@/hooks/common/useCountdown';
import { formatWait } from '@/utils/authErrors';

interface ResendCodeLineProps {
  resendAt: number | null;
  onResend: () => void;
  isPending: boolean;
}

const ResendCodeLine = ({ resendAt, onResend, isPending }: ResendCodeLineProps) => {
  const { t } = useTranslation('login');
  const secondsLeft = useCountdown(resendAt);

  if (secondsLeft > 0) {
    return (
      <Typography variant="body2" color="text.secondary" textAlign="center" aria-live="polite">
        {t('verify.notArrived', { time: formatWait(secondsLeft) })}
      </Typography>
    );
  }

  return (
    <Typography variant="body2" color="text.secondary" textAlign="center">
      {t('verify.resend')}{' '}
      <Link
        component="button"
        type="button"
        onClick={onResend}
        disabled={isPending}
        sx={{ verticalAlign: 'baseline' }}
      >
        {t('verify.resendLink')}
      </Link>
    </Typography>
  );
};

export default ResendCodeLine;
