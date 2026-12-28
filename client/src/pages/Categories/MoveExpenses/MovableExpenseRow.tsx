import { MovableExpense } from '@lyra/shared';
import { ButtonBase, Checkbox } from '@mui/material';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { EXPENSE_ROW } from '@/pages/Categories/MoveExpenses/styles';

interface MovableExpenseRowProps {
  expense: MovableExpense;
  isSelected: boolean;
  onToggle: () => void;
}

const MovableExpenseRow = ({ expense, isSelected, onToggle }: MovableExpenseRowProps) => {
  const { t } = useTranslation('categories');

  return (
    <ButtonBase
      role="checkbox"
      aria-checked={isSelected}
      onClick={onToggle}
      sx={{ display: 'block', width: '100%', textAlign: 'start' }}
    >
      <ListRowLayout
        {...EXPENSE_ROW}
        icon={<Checkbox checked={isSelected} tabIndex={-1} aria-hidden component="span" />}
        title={expense.name || t('moveExpenses.unnamed')}
        subtitle={dayjs(expense.date).format('DD/MM')}
        value={<CurrencyText variant="inherit" value={expense.amount} color="error.main" />}
      />
    </ButtonBase>
  );
};

export default MovableExpenseRow;
