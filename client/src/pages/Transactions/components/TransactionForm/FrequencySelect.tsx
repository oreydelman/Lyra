import { RECURRING_FREQUENCIES, RecurringFrequency, TransactionFormValues } from '@lyra/shared';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { isFixedRecurrence } from '@/pages/Transactions/components/TransactionForm/recurrence';

const FrequencySelect = () => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const recurrence = useWatch({ control, name: 'recurrence' });
  const [lastFrequency, setLastFrequency] = useState<RecurringFrequency>('Monthly');

  useEffect(() => {
    if (isFixedRecurrence(recurrence)) {
      setLastFrequency(recurrence);
    }
  }, [recurrence]);

  const getLabel = (frequency: RecurringFrequency) =>
    t(`fixed.frequencies.${frequency.toLowerCase() as Lowercase<RecurringFrequency>}`);

  const options = RECURRING_FREQUENCIES.map(value => ({
    value: value as string,
    label: getLabel(value),
  }));

  // The field stays on screen while its box closes, when the form value is no longer a frequency.
  if (!isFixedRecurrence(recurrence)) {
    options.push({ value: recurrence, label: getLabel(lastFrequency) });
  }

  return <RHFSelect name="recurrence" label={t('fixed.howOften')} options={options} />;
};

export default FrequencySelect;
