import { Link, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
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

  return (
    <Column spacing={0.5}>
      <Typography variant="body2" color="text.secondary">
        {t('verify.validFor')}
      </Typography>
      {/* The countdown and the link share one line box, so nothing moves when they swap. */}
      <Typography variant="body2" color="text.secondary" aria-live="polite">
        {secondsLeft > 0 ? (
          t('verify.resendIn', { time: formatWait(secondsLeft) })
        ) : (
          <Link
            component="button"
            type="button"
            onClick={onResend}
            disabled={isPending}
            sx={{ font: 'inherit', fontWeight: 700, verticalAlign: 'baseline' }}
          >
            {t('verify.resendLink')}
          </Link>
        )}
      </Typography>
    </Column>
  );
};

export default ResendCodeLine;
