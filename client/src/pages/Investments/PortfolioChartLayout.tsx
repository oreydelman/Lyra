import type { HistoryRangeValue } from '@lyra/shared';
import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import RangeChips from '@/pages/Investments/RangeChips';
import { INVESTMENT_SECTION } from '@/pages/Investments/styles';

interface PortfolioChartLayoutProps {
  range: HistoryRangeValue;
  onRangeChange: (range: HistoryRangeValue) => void;
  onAddPurchase: () => void;
  subtitle: ReactNode;
  fundFilter: ReactNode;
  body: ReactNode;
  legend?: ReactNode;
}

const PortfolioChartLayout = ({
  range,
  onRangeChange,
  onAddPurchase,
  subtitle,
  fundFilter,
  body,
  legend,
}: PortfolioChartLayoutProps) => {
  const { t } = useTranslation('investments');

  return (
    <SectionLayout
      {...INVESTMENT_SECTION}
      spacing={2}
      title={t('chart.title')}
      subtitle={subtitle}
      headerProps={{ alignItems: 'flex-start', spacing: 1.5 }}
      action={
        <Row spacing={1.5} alignItems="center" sx={{ display: { xs: 'none', md: 'flex' } }}>
          <RangeChips range={range} onChange={onRangeChange} />
          {fundFilter}
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAddPurchase}
            data-tour={TOUR_TARGETS.investmentsAdd}
          >
            {t('header.addPurchase')}
          </Button>
        </Row>
      }
    >
      <Row
        spacing={1.5}
        alignItems="center"
        justifyContent="space-between"
        sx={{ display: { xs: 'flex', md: 'none' } }}
      >
        <RangeChips range={range} onChange={onRangeChange} />
        {fundFilter}
      </Row>
      {body}
      {legend}
    </SectionLayout>
  );
};

export default PortfolioChartLayout;
