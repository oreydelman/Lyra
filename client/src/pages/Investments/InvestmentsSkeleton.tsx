import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import SectionLayout from '@/components/shared/ui/SectionLayout';
import AllocationSkeleton from '@/pages/Investments/AllocationSkeleton';
import ChartPanelSkeleton, {
  ChartPanelSkeletonProps,
} from '@/pages/Investments/ChartPanelSkeleton';
import PortfolioOverviewLayout from '@/pages/Investments/PortfolioOverviewLayout';
import PortfolioSummarySkeleton from '@/pages/Investments/PortfolioSummarySkeleton';
import PurchaseCardSkeleton from '@/pages/Investments/PurchaseCardSkeleton';
import { getPurchaseStripStyle, INVESTMENT_SECTION } from '@/pages/Investments/styles';

const PURCHASE_CARDS = 3;

const InvestmentsSkeleton = (chartControls: ChartPanelSkeletonProps) => {
  const { t } = useTranslation('investments');

  return (
    <>
      <PortfolioOverviewLayout
        inert
        summary={<PortfolioSummarySkeleton />}
        allocation={<AllocationSkeleton />}
        chart={<ChartPanelSkeleton {...chartControls} />}
      />
      <SectionLayout
        {...INVESTMENT_SECTION}
        title={t('purchases.title')}
        subtitle={t('purchases.hint')}
      >
        <Row sx={getPurchaseStripStyle()}>
          {Array.from({ length: PURCHASE_CARDS }, (_, index) => (
            <PurchaseCardSkeleton key={index} />
          ))}
        </Row>
      </SectionLayout>
    </>
  );
};

export default InvestmentsSkeleton;
