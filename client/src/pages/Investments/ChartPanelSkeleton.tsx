import type { HistoryRangeValue } from '@lyra/shared';
import { Skeleton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { CHART_HEIGHT } from '@/pages/Investments/chartModel';
import FundFilterTrigger from '@/pages/Investments/FundFilterTrigger';
import PortfolioChartLayout from '@/pages/Investments/PortfolioChartLayout';
import PortfolioChartSkeleton from '@/pages/Investments/PortfolioChartSkeleton';

export interface ChartPanelSkeletonProps {
  range: HistoryRangeValue;
  onRangeChange: (range: HistoryRangeValue) => void;
  onAddPurchase: () => void;
}

const FUND_COUNT_SIZE = 20;

const ChartPanelSkeleton = (chartControls: ChartPanelSkeletonProps) => {
  const { t } = useTranslation('investments');
  const isSmallScreen = useIsSmallScreen();

  return (
    <PortfolioChartLayout
      {...chartControls}
      subtitle={<Skeleton width={120} />}
      fundFilter={
        <FundFilterTrigger
          disabled
          label={t('filter.allFunds')}
          count={<Skeleton variant="circular" width={FUND_COUNT_SIZE} height={FUND_COUNT_SIZE} />}
        />
      }
      body={
        <PortfolioChartSkeleton
          height={isSmallScreen ? CHART_HEIGHT.mobile : CHART_HEIGHT.desktop}
        />
      }
    />
  );
};

export default ChartPanelSkeleton;
