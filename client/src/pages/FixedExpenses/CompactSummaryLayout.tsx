import { Card, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getCardStyle } from '@/pages/FixedExpenses/styles';

export const COMPACT_TOTAL_TEXT = { variant: 'h5', fontWeight: 700 } as const;

interface CompactSummaryLayoutProps {
  donut: ReactNode;
  yearly: ReactNode;
  nextChargeName: ReactNode;
  nextChargeWhen: ReactNode;
  nextChargeAmount: ReactNode;
}

const CompactSummaryLayout = ({
  donut,
  yearly,
  nextChargeName,
  nextChargeWhen,
  nextChargeAmount,
}: CompactSummaryLayoutProps) => {
  const { t } = useTranslation('fixedExpenses');

  return (
    <Card sx={getCardStyle()}>
      <Row alignItems="center" spacing={2.5}>
        {donut}
        <Column spacing={0.5} sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">
            {t('summary.perYearLabel')}
          </Typography>
          {yearly}
          <Typography variant="body2" component="div" color="text.secondary">
            {`${t('summary.nextCharge')}: `}
            {nextChargeName}
          </Typography>
          <Row spacing={0.5} alignItems="baseline" flexWrap="wrap" useFlexGap>
            <Typography variant="body2" component="div" color="text.secondary">
              {nextChargeWhen}
            </Typography>
            {nextChargeAmount}
          </Row>
        </Column>
      </Row>
    </Card>
  );
};

export default CompactSummaryLayout;
