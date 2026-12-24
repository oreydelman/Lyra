import { FIXED_EXPENSE_KINDS, FixedExpenseDetailsDTO } from '@lyra/shared';
import { RHFToggleGroup } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BillTypePicker from '@/components/features/fixedExpenses/BillTypePicker';
import SubscriptionProviderPicker from '@/components/features/fixedExpenses/SubscriptionProviderPicker';

interface FixedExpenseKindFieldsProps {
  isNewExpense?: boolean;
}

const FixedExpenseKindFields = ({ isNewExpense = false }: FixedExpenseKindFieldsProps) => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<FixedExpenseDetailsDTO>();
  // A new expense may be left undecided, and the fixed expenses page asks about it later.
  const defaultKind = isNewExpense ? undefined : 'regular';
  const kind = useWatch({ control, name: 'kind' }) ?? defaultKind;

  return (
    <Column spacing={1.5}>
      <RHFToggleGroup
        name="kind"
        label={t('fixedExpense.question')}
        defaultValue={defaultKind}
        options={FIXED_EXPENSE_KINDS.map(value => ({ value, label: t(`fixedExpense.kinds.${value}`) }))}
      />
      {kind === 'subscription' && <SubscriptionProviderPicker isNewExpense={isNewExpense} />}
      {kind === 'bill' && <BillTypePicker />}
    </Column>
  );
};

export default FixedExpenseKindFields;
