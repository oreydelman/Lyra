import { Alert, InputAdornment, TextField } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { AccountDto } from '@/types/Account';

import BalanceStepLayout, { BALANCE_FIELD_ID } from './BalanceStepLayout';
import { getBalanceInputStyle } from './styles';

interface BalanceStepContentProps {
  accountId: string;
  onComplete: () => void;
}

const parseBalance = (raw: string): number | null => {
  const trimmed = raw.trim();

  if (trimmed === '') {
    return null;
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const num = Number(trimmed);

  if (!Number.isFinite(num)) {
    return null;
  }

  return num;
};

const BalanceStepContent = ({ accountId, onComplete }: BalanceStepContentProps) => {
  const { t, i18n } = useTranslation('user');
  const isRtl = i18n.dir() === 'rtl';
  const [rawValue, setRawValue] = useState('');
  const [showError, setShowError] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);

  const mutation = useApiMutation<AccountDto, { balance: number }>({
    method: 'patch',
    url: API_ROUTES.ACCOUNT_BY_ID(accountId),
    queryKeysToInvalidate: [queryKeys.accounts()],
  });

  const submitBalance = () => {
    const parsed = parseBalance(rawValue);

    if (parsed === null) {
      setShowError(true);
      return;
    }

    setShowError(false);
    setHasSaveError(false);
    // Move on only once the balance is saved, so a failed save is never silently lost.
    mutation.mutate(
      { balance: parsed },
      { onSuccess: onComplete, onError: () => setHasSaveError(true) }
    );
  };

  const updateRawValue = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRawValue(event.target.value);

    if (showError) {
      setShowError(false);
    }
  };

  return (
    <BalanceStepLayout
      onContinue={submitBalance}
      onSkip={onComplete}
      isSaving={mutation.isPending}
      field={
        <TextField
          id={BALANCE_FIELD_ID}
          value={rawValue}
          onChange={updateRawValue}
          type="text"
          fullWidth
          error={showError}
          helperText={showError ? t('balanceStep.invalid') : ''}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start" disablePointerEvents>
                  ₪
                </InputAdornment>
              ),
              sx: getBalanceInputStyle(),
              inputProps: {
                inputMode: 'decimal',
                dir: 'ltr',
                style: { textAlign: isRtl ? 'right' : 'left' },
              },
            },
          }}
        />
      }
      error={
        hasSaveError && (
          <Alert severity="error" role="alert">
            {t('onboarding.saveError')}
          </Alert>
        )
      }
    />
  );
};

export default BalanceStepContent;
