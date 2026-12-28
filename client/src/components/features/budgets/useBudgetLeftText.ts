import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';

// "240 left" or "110 over".
export const useBudgetLeftText = () => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();

  return (left: number) =>
    left < 0 ? t('over', { amount: formatAmount(-left) }) : t('left', { amount: formatAmount(left) });
};
