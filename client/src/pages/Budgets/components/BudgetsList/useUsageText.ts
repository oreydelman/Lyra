import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { BudgetUsage } from '@/utils/entities/budgetUsage';

export const useUsageText = () => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();

  return ({ status, left }: BudgetUsage) => {
    if (status === 'full') {
      return t('usedUp');
    }

    return status === 'over'
      ? t('over', { amount: formatAmount(-left) })
      : t('left', { amount: formatAmount(left) });
  };
};
