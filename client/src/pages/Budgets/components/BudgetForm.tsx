import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoriesSelect from '@/components/features/categories/CategoriesSelect';
import { useCategories } from '@/hooks/entities/useCategories';
import BudgetMonthsQuestion from '@/pages/Budgets/components/BudgetMonths/BudgetMonthsQuestion';

interface BudgetMonthsTarget {
  year: number;
  currentMonth: number;
}

interface BudgetFormProps {
  showCategorySelect?: boolean;
  // Present only when creating; editing always targets the one month being edited.
  monthsTarget?: BudgetMonthsTarget;
}

const BudgetForm = ({ showCategorySelect = false, monthsTarget }: BudgetFormProps) => {
  const { t } = useTranslation('budgets');
  const { categories } = useCategories();
  const expenseCategories = categories.filter(c => c.type === 'Expense');

  return (
    <Column spacing={2}>
      {showCategorySelect && <CategoriesSelect filteredCategories={expenseCategories} />}
      <TextInput name="limit" label={t('dialog.limitLabel')} type="number" />
      {monthsTarget && (
        <BudgetMonthsQuestion year={monthsTarget.year} currentMonth={monthsTarget.currentMonth} />
      )}
    </Column>
  );
};

export default BudgetForm;
