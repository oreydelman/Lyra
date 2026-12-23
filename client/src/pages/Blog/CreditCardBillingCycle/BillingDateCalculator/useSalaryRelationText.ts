import { SalaryRelation } from '@lyra/shared';
import { useTranslation } from 'react-i18next';

export const useSalaryRelationText = () => {
  const { t } = useTranslation('calculators');

  return (relation: SalaryRelation): string => {
    if (relation.kind === 'sameDay') {
      return t('billingDate.relation.sameDay');
    }

    if (relation.kind === 'before') {
      return t('billingDate.relation.before', { count: relation.days });
    }

    return relation.isMinimum
      ? t('billingDate.relation.afterAtLeast', { count: relation.days })
      : t('billingDate.relation.after', { count: relation.days });
  };
};
