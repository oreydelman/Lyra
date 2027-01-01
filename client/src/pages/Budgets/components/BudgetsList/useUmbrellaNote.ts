import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

export const useUmbrellaNote = () => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();

  return ({ overspentNames, outside }: UmbrellaBudgetItem) => {
    if (overspentNames.length > 0) {
      return { text: t('overIn', { names: overspentNames.join(', ') }), isWarning: true };
    }

    if (outside) {
      const amount = formatAmount(outside.spent);

      return {
        text: t('withoutBudget', { amount, names: outside.names.join(', ') }),
        isWarning: false,
      };
    }

    return { text: t('sumOfSubs'), isWarning: false };
  };
};
