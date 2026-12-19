import { BudgetFormValues } from '@lyra/shared';
import { Column } from '@oreydelman/myui/layout';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useMonthLabels } from '@/hooks/common/useMonthsLabels';
import BudgetMonthCell from '@/pages/Budgets/components/BudgetMonths/BudgetMonthCell';
import { getMonthGridStyle } from '@/pages/Budgets/components/BudgetMonths/styles';

interface BudgetMonthGridProps {
  selectedMonths: number[];
  existingMonths: Set<number>;
}

const BudgetMonthGrid = ({ selectedMonths, existingMonths }: BudgetMonthGridProps) => {
  const { t } = useTranslation('budgets');
  const { setValue } = useFormContext<BudgetFormValues>();
  const monthLabels = useMonthLabels();

  const toggleMonth = (month: number) => {
    const next = selectedMonths.includes(month)
      ? selectedMonths.filter(selected => selected !== month)
      : [...selectedMonths, month];

    setValue('customMonths', next, { shouldDirty: true });
  };

  return (
    <Column role="group" aria-label={t('months.question')} sx={getMonthGridStyle()}>
      {monthLabels.map((label, index) => {
        const month = index + 1;
        const hasBudget = existingMonths.has(month);

        return (
          <BudgetMonthCell
            key={month}
            label={label}
            accessibleLabel={hasBudget ? `${label} · ${t('months.hasBudget')}` : label}
            isSelected={selectedMonths.includes(month)}
            hasBudget={hasBudget}
            toggleMonth={() => toggleMonth(month)}
          />
        );
      })}
    </Column>
  );
};

export default BudgetMonthGrid;
