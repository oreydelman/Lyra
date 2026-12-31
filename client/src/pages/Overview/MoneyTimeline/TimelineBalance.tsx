import { Box, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getBalanceCellStyle } from '@/pages/Overview/MoneyTimeline/styles';
import { BalanceStatus } from '@/utils/entities/cashTimeline';

interface TimelineBalanceProps {
  balance: number;
  status: BalanceStatus;
  isNow?: boolean;
}

const TimelineBalance = ({ balance, status, isNow = false }: TimelineBalanceProps) => {
  const { t } = useTranslation('overview');

  return (
    <Column sx={getBalanceCellStyle(status, isNow)}>
      {!isNow && (
        <Box component="span" sx={visuallyHidden}>
          {t('timeline.balanceAfter')}
        </Box>
      )}
      <CurrencyText value={balance} fontSize="0.9375rem" fontWeight={700} lineHeight={1.25} />
      {status !== 'positive' && (
        <Typography variant="caption" fontWeight={500} lineHeight={1.25}>
          {t(`timeline.status.${status}`)}
        </Typography>
      )}
    </Column>
  );
};

export default TimelineBalance;
