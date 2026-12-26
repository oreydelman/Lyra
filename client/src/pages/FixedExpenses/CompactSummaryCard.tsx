import CurrencyText from '@/components/shared/ui/CurrencyText';
import CompactSummaryLayout, {
  COMPACT_TOTAL_TEXT,
} from '@/pages/FixedExpenses/CompactSummaryLayout';
import { FixedExpensesSummaryProps } from '@/pages/FixedExpenses/FixedExpensesSummary';
import SpendDonut from '@/pages/FixedExpenses/SpendDonut';
import { DONUT_SIZE } from '@/pages/FixedExpenses/styles';
import { useRelativeChargeLabel } from '@/pages/FixedExpenses/useRelativeChargeLabel';

const CompactSummaryCard = ({ totals, groups, nextCharge }: FixedExpensesSummaryProps) => {
  const getWhen = useRelativeChargeLabel();

  return (
    <CompactSummaryLayout
      donut={<SpendDonut groups={groups} monthly={totals.monthly} size={DONUT_SIZE.compact} />}
      yearly={
        <CurrencyText
          value={totals.yearly}
          {...COMPACT_TOTAL_TEXT}
          sx={{ alignSelf: 'flex-start' }}
        />
      }
      nextChargeName={nextCharge.name}
      nextChargeWhen={getWhen(nextCharge.nextDate)}
      nextChargeAmount={
        <CurrencyText value={nextCharge.amount} variant="body2" color="text.secondary" />
      }
    />
  );
};

export default CompactSummaryCard;
