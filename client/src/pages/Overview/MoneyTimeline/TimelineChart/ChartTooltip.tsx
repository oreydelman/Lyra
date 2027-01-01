import { Paper, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { BalanceStep } from '@/utils/entities/cashTimeline';

interface ChartTooltipProps {
  steps: BalanceStep[];
  active?: boolean;
  payload?: readonly { payload: BalanceStep }[];
}

const ChartTooltip = ({ steps, active, payload }: ChartTooltipProps) => {
  const { t, i18n } = useTranslation('overview');
  const date = payload?.[0]?.payload.date;

  if (!active || !date) {
    return null;
  }

  // A day with both charges and income has two balances worth showing.
  const daySteps = steps.filter(step => step.date === date);

  return (
    <Paper dir={i18n.dir()} sx={{ px: 1.5, py: 1 }}>
      <Column spacing={0.25}>
        <Typography variant="caption" color="text.secondary">
          {dayjs(date).format(t('timeline.dateFormat'))}
        </Typography>
        {daySteps.map(({ balance, moment }) => (
          <Typography key={moment} variant="body2" noWrap>
            {daySteps.length > 1 && `${t(`timeline.chart.${moment}`)}: `}
            <CurrencyText value={balance} variant="inherit" fontWeight={700} />
          </Typography>
        ))}
      </Column>
    </Paper>
  );
};

export default ChartTooltip;
