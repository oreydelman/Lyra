import {
  Alert,
  Button,
  CircularProgress,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { AccountDto } from '@/types/Account';

import OnboardingStepLayout from './OnboardingStepLayout';
import { getMainActionStyle } from './styles';

interface BalanceStepContentProps {
  accountId: string;
  onComplete: () => void;
}

const FIELD_ID = 'onboarding-balance';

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
    <OnboardingStepLayout
      title={t('balanceStep.title')}
      subtitle={t('balanceStep.subtitle')}
      footer={
        <>
          <Button
            variant="contained"
            fullWidth
            onClick={submitBalance}
            disabled={mutation.isPending}
            aria-busy={mutation.isPending}
            sx={getMainActionStyle}
          >
            {mutation.isPending ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              t('balanceStep.continue')
            )}
          </Button>
          <Button
            variant="text"
            onClick={onComplete}
            disabled={mutation.isPending}
            sx={{ color: 'text.secondary' }}
          >
            {t('balanceStep.skip')}
          </Button>
        </>
      }
    >
      <Column spacing={1}>
        <Typography variant="caption" color="text.secondary" component="label" htmlFor={FIELD_ID}>
          {t('balanceStep.label')}
        </Typography>
        <TextField
          id={FIELD_ID}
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
              sx: { borderRadius: 3, fontSize: '1.5rem' },
              inputProps: {
                inputMode: 'decimal',
                dir: 'ltr',
                style: { textAlign: isRtl ? 'right' : 'left' },
              },
            },
          }}
        />
      </Column>

      {hasSaveError && (
        <Alert severity="error" role="alert">
          {t('onboarding.saveError')}
        </Alert>
      )}
    </OnboardingStepLayout>
  );
};

export default BalanceStepContent;
