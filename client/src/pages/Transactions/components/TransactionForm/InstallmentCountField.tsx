import {
  DEFAULT_INSTALLMENTS,
  isValidInstallmentCount,
  MAX_INSTALLMENTS,
  MIN_INSTALLMENTS,
  TransactionFormValues,
} from '@lyra/shared';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { IconButton, InputBase } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useController, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  getCountButtonStyle,
  getCountControlStyle,
  getCountInputStyle,
} from '@/pages/Transactions/components/TransactionForm/styles';

interface InstallmentCountFieldProps {
  labelId: string;
  messageId: string;
}

const MAX_DIGITS = String(MAX_INSTALLMENTS).length;

// Not MyUI: its number field steps with small arrows, too small to tap repeatedly on a phone.
const InstallmentCountField = ({ labelId, messageId }: InstallmentCountFieldProps) => {
  const { t } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const { field } = useController({ control, name: 'installmentCount' });
  const count = field.value ?? null;

  const typeCount = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS);

    field.onChange(digits === '' ? null : Number(digits));
  };

  const stepCount = (step: 1 | -1) => {
    const next = count === null ? DEFAULT_INSTALLMENTS : count + step;

    field.onChange(Math.min(Math.max(next, MIN_INSTALLMENTS), MAX_INSTALLMENTS));
  };

  return (
    <Row role="group" aria-labelledby={labelId} sx={getCountControlStyle(!isValidInstallmentCount(count))}>
      <IconButton
        aria-label={t('installments.fewer')}
        disabled={count !== null && count <= MIN_INSTALLMENTS}
        onClick={() => stepCount(-1)}
        sx={getCountButtonStyle()}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <InputBase
        inputRef={field.ref}
        value={count ?? ''}
        onChange={event => typeCount(event.target.value)}
        onBlur={field.onBlur}
        inputProps={{
          inputMode: 'numeric',
          dir: 'ltr',
          'aria-labelledby': labelId,
          'aria-describedby': messageId,
          'aria-invalid': !isValidInstallmentCount(count),
        }}
        sx={getCountInputStyle()}
      />
      <IconButton
        aria-label={t('installments.more')}
        disabled={count !== null && count >= MAX_INSTALLMENTS}
        onClick={() => stepCount(1)}
        sx={getCountButtonStyle()}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Row>
  );
};

export default InstallmentCountField;
