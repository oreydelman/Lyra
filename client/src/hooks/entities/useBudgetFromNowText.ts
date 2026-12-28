import { CategoryBudgetMonth } from '@lyra/shared';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { getMonthName } from '@/utils/monthNames';

const getTextKey = (budgets: CategoryBudgetMonth[]) => {
  if (budgets.length === 1) {
    return 'single';
  }

  return budgets.every(({ limit }) => limit === budgets[0].limit) ? 'same' : 'varies';
};

// Puts the budgets of this month and the ones after it into one short sentence.
export const useBudgetFromNowText = () => {
  const { t, i18n } = useTranslation('categories');
  const formatAmount = useCurrencyFormatter();

  return (budgets: CategoryBudgetMonth[]) =>
    t(`budgetFromNow.${getTextKey(budgets)}`, {
      amount: formatAmount(budgets[0].limit),
      month: getMonthName(budgets[0].month - 1, i18n.language),
    });
};
