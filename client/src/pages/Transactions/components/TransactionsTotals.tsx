import CurrencyText from '@/components/shared/ui/CurrencyText';
import TransactionsTotalsLayout, {
  TOTAL_TEXT,
} from '@/pages/Transactions/components/TransactionsTotalsLayout';
import TransactionsTotalsSkeleton from '@/pages/Transactions/components/TransactionsTotalsSkeleton';
import { TransactionTotalsDto } from '@/types/Transaction';

interface TransactionsTotalsProps {
  totals?: TransactionTotalsDto;
  isLoading: boolean;
}

const TransactionsTotals = ({ totals, isLoading }: TransactionsTotalsProps) => {
  if (isLoading || !totals) {
    return <TransactionsTotalsSkeleton />;
  }

  return (
    <TransactionsTotalsLayout
      income={
        <CurrencyText
          value={totals.income}
          hasColor={totals.income !== 0}
          hasSign
          {...TOTAL_TEXT}
        />
      }
      expenses={
        <CurrencyText
          value={-totals.expenses || 0}
          hasColor={totals.expenses !== 0}
          {...TOTAL_TEXT}
        />
      }
      net={<CurrencyText value={totals.net} hasColor={totals.net !== 0} hasSign {...TOTAL_TEXT} />}
    />
  );
};

export default TransactionsTotals;
