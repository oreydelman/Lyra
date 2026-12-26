import { Box, Card, Divider, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  getCardStyle,
  getNextChargeBoxStyle,
  getSummaryGridStyle,
} from '@/pages/FixedExpenses/styles';

export const WIDE_TOTAL_TEXT = { variant: 'h2', fontWeight: 700 } as const;

interface WideSummaryLayoutProps {
  monthly: ReactNode;
  yearly: ReactNode;
  nextChargeIcon: ReactNode;
  nextCharge: ReactNode;
  nextChargeAmount: ReactNode;
  donut: ReactNode;
  legend: ReactNode;
}

const WideSummaryLayout = ({
  monthly,
  yearly,
  nextChargeIcon,
  nextCharge,
  nextChargeAmount,
  donut,
  legend,
}: WideSummaryLayoutProps) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <Box sx={getSummaryGridStyle()}>
      <Card sx={getCardStyle()}>
        <Column height="100%" justifyContent="space-between" spacing={2}>
          <Column spacing={0.5}>
            <Typography color="text.secondary">{t('summary.monthlyLabel')}</Typography>
            {monthly}
            <Row spacing={0.5} alignItems="baseline">
              {yearly}
              <Typography color="text.secondary">{t('summary.perYear')}</Typography>
            </Row>
          </Column>
          <Row alignItems="center" spacing={1.5} sx={getNextChargeBoxStyle()}>
            {nextChargeIcon}
            <Typography variant="body2" component="div" sx={{ flex: 1, minWidth: 0 }}>
              {`${t('summary.nextCharge')}: `}
              {nextCharge}
            </Typography>
            {nextChargeAmount}
          </Row>
        </Column>
      </Card>
      <Card sx={getCardStyle()}>
        <Row height="100%" alignItems="center" spacing={4}>
          {donut}
          <Column divider={<Divider />} sx={{ flex: 1, minWidth: 0 }}>
            {legend}
          </Column>
        </Row>
      </Card>
    </Box>
  );
};

export default WideSummaryLayout;
