import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import HealthIndicatorsGrid from '@/components/features/overview/HealthIndicatorsGrid';

export const NET_TEXT = { variant: 'h4', fontWeight: 700 } as const;

interface RetrospectiveLayoutProps {
  net: ReactNode;
  subtitle: ReactNode;
  income: ReactNode;
  expenses: ReactNode;
}

const RetrospectiveLayout = ({ net, subtitle, income, expenses }: RetrospectiveLayoutProps) => {
  const { t } = useTranslation('overview');

  return (
    <Column spacing={2.5}>
      <Column spacing={0.5}>
        <Typography variant="body2" color="text.secondary">
          {t('retrospectiveOverview.title')}
        </Typography>
        <Row alignItems="baseline" spacing={0.75} flexWrap="wrap">
          {net}
          <Typography variant="subtitle1" color="text.primary">
            {t('retrospectiveOverview.netSuffix')}
          </Typography>
        </Row>
        <Typography variant="body2" color="text.disabled">
          {subtitle}
        </Typography>
      </Column>
      <HealthIndicatorsGrid
        tiles={[
          { label: t('general.income'), value: income, description: '' },
          { label: t('general.expenses'), value: expenses, description: '' },
        ]}
      />
    </Column>
  );
};

export default RetrospectiveLayout;
