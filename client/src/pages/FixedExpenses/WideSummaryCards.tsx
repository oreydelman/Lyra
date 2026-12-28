import CurrencyText from '@/components/shared/ui/CurrencyText';
import DonutLegendRow from '@/pages/FixedExpenses/DonutLegendRow';
import { FixedExpensesSummaryProps } from '@/pages/FixedExpenses/FixedExpensesSummary';
import FixedExpenseThumbnail from '@/pages/FixedExpenses/FixedExpenseThumbnail';
import SpendDonut from '@/pages/FixedExpenses/SpendDonut';
import { DONUT_SIZE, NEXT_CHARGE_ICON_SIZE } from '@/pages/FixedExpenses/styles';
import { useRelativeChargeLabel } from '@/pages/FixedExpenses/useRelativeChargeLabel';
import WideSummaryLayout, { WIDE_TOTAL_TEXT } from '@/pages/FixedExpenses/WideSummaryLayout';

const WideSummaryCards = ({ totals, groups, nextCharge }: FixedExpensesSummaryProps) => {
  const getWhen = useRelativeChargeLabel();

  return (
    <WideSummaryLayout
      monthly={
        <CurrencyText
          value={totals.monthly}
          {...WIDE_TOTAL_TEXT}
          sx={{ alignSelf: 'flex-start' }}
        />
      }
      yearly={<CurrencyText value={totals.yearly} variant="body1" color="text.secondary" />}
      nextChargeIcon={<FixedExpenseThumbnail item={nextCharge} size={NEXT_CHARGE_ICON_SIZE} />}
      nextCharge={
        <>
          <strong>{nextCharge.name}</strong>
          {` ${getWhen(nextCharge.nextDate)}`}
        </>
      }
      nextChargeAmount={<CurrencyText value={nextCharge.amount} fontWeight={700} />}
      donut={<SpendDonut groups={groups} monthly={totals.monthly} size={DONUT_SIZE.wide} />}
      legend={groups.map(group => (
        <DonutLegendRow key={group.id} group={group} />
      ))}
    />
  );
};

export default WideSummaryCards;
