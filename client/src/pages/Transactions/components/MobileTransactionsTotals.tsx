import MobileTransactionsTotal from '@/pages/Transactions/components/MobileTransactionsTotal';
import MobileTransactionsTotalsCard from '@/pages/Transactions/components/MobileTransactionsTotalsCard';
import { TransactionTotalsDto } from '@/types/Transaction';

interface MobileTransactionsTotalsProps {
  totals?: TransactionTotalsDto;
}

const MobileTransactionsTotals = ({ totals }: MobileTransactionsTotalsProps) => (
  <MobileTransactionsTotalsCard
    income={
      <MobileTransactionsTotal
        labelKey="typeToggle.income"
        value={totals?.income ?? 0}
        color="success"
      />
    }
    expenses={
      <MobileTransactionsTotal
        labelKey="typeToggle.expenses"
        value={totals?.expenses ?? 0}
        color="error"
      />
    }
  />
);

export default MobileTransactionsTotals;
