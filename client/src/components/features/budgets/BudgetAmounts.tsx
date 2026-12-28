import CurrencyText from '@/components/shared/ui/CurrencyText';

interface BudgetAmountsProps {
  spent: number;
  limit: number | null;
}

const BudgetAmounts = ({ spent, limit }: BudgetAmountsProps) => (
  <>
    <CurrencyText value={spent} variant="inherit" color="inherit" />
    {limit !== null && (
      <>
        {' / '}
        <CurrencyText value={limit} variant="inherit" color="inherit" />
      </>
    )}
  </>
);

export default BudgetAmounts;
