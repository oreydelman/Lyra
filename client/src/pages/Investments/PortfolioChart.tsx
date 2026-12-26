import type { HistoryRangeValue } from '@lyra/shared';
import { Button, Skeleton, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useInvestmentHistory } from '@/hooks/entities/useInvestments';
import ChartLegend from '@/pages/Investments/ChartLegend';
import { CHART_HEIGHT } from '@/pages/Investments/chartModel';
import FundFilterDropdown from '@/pages/Investments/FundFilterDropdown';
import PortfolioChartBody from '@/pages/Investments/PortfolioChartBody';
import PortfolioChartLayout from '@/pages/Investments/PortfolioChartLayout';
import PortfolioChartSkeleton from '@/pages/Investments/PortfolioChartSkeleton';
import type { FundColor } from '@/theme/investmentColors';
import type { InvestmentFundDto, InvestmentPurchaseViewDto } from '@/types/Investment';
import { formatMonthYearLong } from '@/utils/investmentFormat';

interface PortfolioChartProps {
  funds: InvestmentFundDto[];
  purchaseViews: InvestmentPurchaseViewDto[];
  colors: Map<string, FundColor>;
  range: HistoryRangeValue;
  onRangeChange: (range: HistoryRangeValue) => void;
  selectedSymbols: string[];
  isAllSelected: boolean;
  symbolsForQuery: string[];
  onSelectAll: () => void;
  onToggleFund: (symbol: string) => void;
  onAddPurchase: () => void;
}

const PortfolioChart = ({
  funds,
  purchaseViews,
  colors,
  range,
  onRangeChange,
  selectedSymbols,
  isAllSelected,
  symbolsForQuery,
  onSelectAll,
  onToggleFund,
  onAddPurchase,
}: PortfolioChartProps) => {
  const { t, i18n } = useTranslation('investments');
  const isSmallScreen = useIsSmallScreen();
  const { history, isLoading, isError, refetch } = useInvestmentHistory(range, symbolsForQuery);
  const height = isSmallScreen ? CHART_HEIGHT.mobile : CHART_HEIGHT.desktop;
  const startDate = history?.series[0]?.date;
  const visibleFunds = funds.filter(fund => selectedSymbols.includes(fund.yahooSymbol));

  const renderBody = () => {
    if (isLoading) {
      return <PortfolioChartSkeleton height={height} />;
    }

    if (isError || !history) {
      return (
        <Column alignItems="center" justifyContent="center" spacing={1.5} sx={{ height }}>
          <Typography color="text.secondary">{t('chart.error')}</Typography>
          <Button size="small" variant="outlined" onClick={() => refetch()}>
            {t('chart.retry')}
          </Button>
        </Column>
      );
    }

    if (history.series.length === 0) {
      return (
        <Column alignItems="center" justifyContent="center" sx={{ height }}>
          <Typography color="text.secondary">
            {t(history.purchases.length > 0 ? 'chart.waitingForTradingDay' : 'chart.noData')}
          </Typography>
        </Column>
      );
    }

    return (
      <PortfolioChartBody
        history={history}
        purchaseViews={purchaseViews}
        colors={colors}
        height={height}
      />
    );
  };

  return (
    <PortfolioChartLayout
      range={range}
      onRangeChange={onRangeChange}
      onAddPurchase={onAddPurchase}
      subtitle={
        isLoading ? (
          <Skeleton width={120} />
        ) : (
          startDate && t('chart.subtitle', { from: formatMonthYearLong(startDate, i18n.language) })
        )
      }
      fundFilter={
        <FundFilterDropdown
          funds={funds}
          colors={colors}
          selectedSymbols={selectedSymbols}
          isAllSelected={isAllSelected}
          onSelectAll={onSelectAll}
          onToggleFund={onToggleFund}
        />
      }
      body={renderBody()}
      legend={visibleFunds.length > 1 && <ChartLegend funds={visibleFunds} colors={colors} />}
    />
  );
};

export default PortfolioChart;
