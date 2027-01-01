import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { DETAIL_TEXT, getStatusTint } from '@/pages/Overview/MoneyTimeline/styles';
import { DatedBalance, getBalanceStatus } from '@/utils/entities/cashTimeline';

interface TimelineLowestPointProps {
  lowest: DatedBalance;
  today: string;
  overdraftLimit?: number | null;
}

const TimelineLowestPoint = ({ lowest, today, overdraftLimit }: TimelineLowestPointProps) => {
  const { t } = useTranslation('overview');
  const status = getBalanceStatus(lowest.balance, overdraftLimit);
  const date = dayjs(lowest.date).format(t('timeline.dateFormat'));

  return (
    <Column>
      <Typography fontSize="0.9375rem" lineHeight={1.5}>
        {t('timeline.lowestPoint')}{' '}
        <CurrencyText
          value={lowest.balance}
          fontSize="1.1875rem"
          fontWeight={700}
          lineHeight={1.3}
          sx={[
            { display: 'inline-block', borderRadius: '8px' },
            status !== 'positive' && { px: 0.875 },
            getStatusTint(status),
          ]}
        />{' '}
        <Box component="span" sx={{ whiteSpace: 'nowrap' }}>
          {lowest.date === today ? t('timeline.onToday') : t('timeline.onDate', { date })}
        </Box>
      </Typography>
      {status === 'pastLimit' && (
        <Typography {...DETAIL_TEXT} color="text.secondary">
          <CurrencyText value={-(overdraftLimit ?? 0) - lowest.balance} variant="inherit" />{' '}
          {t('timeline.status.pastLimit')}
        </Typography>
      )}
    </Column>
  );
};

export default TimelineLowestPoint;
