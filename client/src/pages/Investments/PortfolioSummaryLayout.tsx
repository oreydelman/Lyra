import { Chip, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import BreakdownStat from '@/pages/Investments/BreakdownStat';

interface PortfolioSummaryLayoutProps {
  pricesDate: ReactNode;
  staleHint?: ReactNode;
  value: ReactNode;
  profitPill: ReactNode;
  breakdownBar: ReactNode;
  invested: ReactNode;
  profit: ReactNode;
  isLoss?: boolean;
}

const PortfolioSummaryLayout = ({
  pricesDate,
  staleHint,
  value,
  profitPill,
  breakdownBar,
  invested,
  profit,
  isLoss = false,
}: PortfolioSummaryLayoutProps) => {
  const { t } = useTranslation('investments');
  const theme = useTheme();
  const profitDotColor = isLoss ? theme.palette.error.main : theme.palette.success.main;

  return (
    <Column spacing={2.5}>
      <Column spacing={1.25} alignItems="flex-start">
        <Row justifyContent="space-between" alignItems="flex-start" sx={{ width: '100%' }}>
          <Column spacing={0.25}>
            <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>
              {t('summary.currentValue')}
            </Typography>
            {pricesDate}
            {staleHint}
          </Column>
          <Chip label={t('header.currencyChip')} size="small" variant="outlined" />
        </Row>
        {value}
        {profitPill}
      </Column>
      {breakdownBar}
      <Row justifyContent="space-between">
        <BreakdownStat label={t('summary.invested')} dotColor={theme.palette.primary.main}>
          {invested}
        </BreakdownStat>
        <BreakdownStat label={t('summary.profit')} dotColor={profitDotColor}>
          {profit}
        </BreakdownStat>
      </Row>
    </Column>
  );
};

export default PortfolioSummaryLayout;
