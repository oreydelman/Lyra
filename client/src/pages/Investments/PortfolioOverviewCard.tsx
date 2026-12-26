import { ReactNode } from 'react';

import AllocationDonut from '@/pages/Investments/AllocationDonut';
import PortfolioOverviewLayout from '@/pages/Investments/PortfolioOverviewLayout';
import PortfolioSummaryCard from '@/pages/Investments/PortfolioSummaryCard';
import type { FundColor } from '@/theme/investmentColors';
import type { InvestmentSummaryDto } from '@/types/Investment';

interface PortfolioOverviewCardProps {
  summary: InvestmentSummaryDto;
  colors: Map<string, FundColor>;
  chart: ReactNode;
}

const PortfolioOverviewCard = ({ summary, colors, chart }: PortfolioOverviewCardProps) => (
  <PortfolioOverviewLayout
    summary={
      <PortfolioSummaryCard
        totals={summary.totals}
        pricesAsOf={summary.pricesAsOf}
        isStale={summary.stale}
      />
    }
    allocation={<AllocationDonut funds={summary.funds} colors={colors} />}
    chart={chart}
  />
);

export default PortfolioOverviewCard;
