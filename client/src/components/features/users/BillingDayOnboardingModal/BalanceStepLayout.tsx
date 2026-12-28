import { Button, CircularProgress, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import OnboardingStepLayout from './OnboardingStepLayout';
import { getMainActionStyle } from './styles';

export const BALANCE_FIELD_ID = 'onboarding-balance';

interface BalanceStepLayoutProps {
  field: ReactNode;
  error?: ReactNode;
  isSaving?: boolean;
  onContinue?: () => void;
  onSkip?: () => void;
}

const BalanceStepLayout = ({
  field,
  error,
  isSaving = false,
  onContinue,
  onSkip,
}: BalanceStepLayoutProps) => {
  const { t } = useTranslation('user');

  return (
    <OnboardingStepLayout
      title={t('balanceStep.title')}
      subtitle={t('balanceStep.subtitle')}
      footer={
        <>
          <Button
            variant="contained"
            fullWidth
            onClick={onContinue}
            disabled={isSaving || !onContinue}
            aria-busy={isSaving}
            sx={getMainActionStyle}
          >
            {isSaving ? <CircularProgress size={22} color="inherit" /> : t('balanceStep.continue')}
          </Button>
          <Button
            variant="text"
            onClick={onSkip}
            disabled={isSaving || !onSkip}
            sx={{ color: 'text.secondary' }}
          >
            {t('balanceStep.skip')}
          </Button>
        </>
      }
    >
      <Column spacing={1}>
        <Typography
          variant="caption"
          color="text.secondary"
          component="label"
          htmlFor={BALANCE_FIELD_ID}
        >
          {t('balanceStep.label')}
        </Typography>
        {field}
      </Column>
      {error}
    </OnboardingStepLayout>
  );
};

export default BalanceStepLayout;
