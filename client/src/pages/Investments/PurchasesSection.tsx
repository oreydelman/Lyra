import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { usePurchaseTrends } from '@/hooks/entities/useInvestments';
import PurchaseCard from '@/pages/Investments/PurchaseCard';
import { buildPurchaseRows } from '@/pages/Investments/purchaseRows';
import { getPurchaseStripStyle, INVESTMENT_SECTION } from '@/pages/Investments/styles';
import { FundColor, OTHER_FUND_COLOR } from '@/theme/investmentColors';
import type { InvestmentPurchaseViewDto } from '@/types/Investment';

interface PurchasesSectionProps {
  purchases: InvestmentPurchaseViewDto[];
  colors: Map<string, FundColor>;
  selectedSymbols: string[];
  onEdit?: (id: string) => void;
}

const PurchasesSection = ({
  purchases,
  colors,
  selectedSymbols,
  onEdit,
}: PurchasesSectionProps) => {
  const { t } = useTranslation('investments');
  const { trends } = usePurchaseTrends();
  const rows = buildPurchaseRows(purchases, selectedSymbols);

  return (
    <SectionLayout
      {...INVESTMENT_SECTION}
      title={t('purchases.title')}
      subtitle={t('purchases.hint')}
      data-tour={TOUR_TARGETS.investmentsPurchases}
    >
      <Row sx={getPurchaseStripStyle()}>
        {rows.map(row => (
          <PurchaseCard
            key={row.id}
            purchase={row}
            color={colors.get(row.yahooSymbol) ?? OTHER_FUND_COLOR}
            trend={trends[row.id] ?? []}
            onEdit={onEdit}
          />
        ))}
      </Row>
    </SectionLayout>
  );
};

export default PurchasesSection;
