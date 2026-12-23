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
import { getCalculatorLayoutStyle } from '@/pages/Blog/CreditCardBillingCycle/BillingDateCalculator/styles';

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
      <Column sx={getCalculatorLayoutStyle()}>
        <BillingDateForm />
        <BillingDateResults result={result} salaryDay={input.salaryDay} />
      </Column>
    </FormProvider>
  );
};

export default BillingDateCalculator;
