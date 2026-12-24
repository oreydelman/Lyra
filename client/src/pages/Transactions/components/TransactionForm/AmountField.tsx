import { TransactionFormValues } from '@lyra/shared';
import { InputAdornment, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Ref } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  getAmountInputStyle,
  getPerPaymentLabelStyle,
} from '@/pages/Transactions/components/TransactionForm/styles';

interface AmountFieldProps {
  inputRef?: Ref<HTMLInputElement>;
}

// Same limit as the shared amount schema (shared/schemas/common.ts).
const MAX_AMOUNT = 999_999_999;
// Longer numbers need the room the label takes.
const MAX_AMOUNT_BESIDE_LABEL = 999_999;

const blockNegativeAmountKeys = (event: React.KeyboardEvent<HTMLInputElement>) => {
  if (event.key === '-' || event.key === '+' || event.key === 'e' || event.key === 'E') {
    event.preventDefault();
  }
};

// Rejects typing or pasting that would push the amount past MAX_AMOUNT.
const blockAmountOverMax = (event: React.FormEvent<HTMLInputElement>) => {
  const input = event.currentTarget;
  const inserted = (event as unknown as { data?: string | null }).data ?? '';
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  const next = (input.value.slice(0, start) + inserted + input.value.slice(end)).replace(/,/g, '');

  if (next !== '' && Number(next) > MAX_AMOUNT) {
    event.preventDefault();
  }
};

const AmountField = ({ inputRef }: AmountFieldProps) => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const [amount, recurrence] = useWatch({ control, name: ['amount', 'recurrence'] });

  const isPerPayment =
    recurrence === 'Installments' && (amount ?? 0) <= MAX_AMOUNT_BESIDE_LABEL;

  return (
    <TextInput
      ref={inputRef}
      name="amount"
      hiddenLabel
      type="number"
      min={0}
      max={MAX_AMOUNT}
      thousandSeparators
      placeholder="0"
      onKeyDown={blockNegativeAmountKeys}
      slotProps={{
        input: {
          startAdornment: (
            <>
              {isPerPayment && (
                <Typography variant="caption" sx={getPerPaymentLabelStyle()}>
                  {t('installments.perPayment')}
                </Typography>
              )}
              <InputAdornment position="start">₪</InputAdornment>
            </>
          ),
        },
        htmlInput: {
          dir: 'ltr',
          min: 0,
          onBeforeInput: blockAmountOverMax,
          inputMode: 'decimal',
          'aria-label': t('fields.amount'),
        },
      }}
      sx={getAmountInputStyle(amount)}
    />
  );
};

export default AmountField;
