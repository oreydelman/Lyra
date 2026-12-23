import {
  BILLING_DATE_DEFAULTS,
  BillingDateFormValues,
  compareBillingDates,
  toBillingDateInput,
} from '@lyra/shared';
import { Column } from '@oreydelman/myui/layout';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import BillingDateForm from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/BillingDateForm';
import BillingDateResults from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/BillingDateResults';

const BillingDateCalculator = () => {
  const methods = useForm<BillingDateFormValues>({
    defaultValues: BILLING_DATE_DEFAULTS,
    mode: 'onChange',
  });
  const values = useWatch({ control: methods.control });

  const input = toBillingDateInput(values);
  const result = compareBillingDates(input);

  return (
    <FormProvider {...methods}>
      <Column spacing={2}>
        <BillingDateForm />
        <BillingDateResults result={result} salaryDay={input.salaryDay} />
      </Column>
    </FormProvider>
  );
};

export default BillingDateCalculator;
