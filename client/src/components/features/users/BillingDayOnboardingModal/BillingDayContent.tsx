import { Alert, Button, CircularProgress, Grid, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import DayGrid from './DayGrid';
import OnboardingStepLayout from './OnboardingStepLayout';
import { getDayTileStyle, getMainActionStyle } from './styles';

interface BillingDayContentProps {
  onNext: (billingDay: number) => void;
  isSubmitting?: boolean;
  errorMessage?: string;
}

const QUICK_PICK_DAYS = [2, 10, 15, 20];

const BillingDayContent = ({ onNext, isSubmitting = false, errorMessage }: BillingDayContentProps) => {
  const { t } = useTranslation('user');
  const [selectedDay, setSelectedDay] = useState(2);
  const [showDayGrid, setShowDayGrid] = useState(false);

  const advanceStep = () => {
    onNext(selectedDay);
  };

  const revealDayGrid = () => {
    setShowDayGrid(true);
  };

  return (
    <OnboardingStepLayout
      title={t('billingStep.title')}
      subtitle={t('billingStep.subtitle')}
      footer={
        <Button
          variant="contained"
          fullWidth
          onClick={advanceStep}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          sx={getMainActionStyle}
        >
          {isSubmitting ? (
            <CircularProgress size={22} color="inherit" />
          ) : errorMessage ? (
            t('onboarding.retry')
          ) : (
            t('onboardingModal.confirm')
          )}
        </Button>
      }
    >
      {!showDayGrid ? (
        <>
          <Grid container spacing={1.5}>
            {QUICK_PICK_DAYS.map(day => (
              <Grid key={day} size={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  aria-pressed={selectedDay === day}
                  onClick={() => setSelectedDay(day)}
                  sx={getDayTileStyle(selectedDay === day)}
                >
                  <Typography variant="h5" component="span" fontWeight={700} lineHeight={1}>
                    {day}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('onboardingModal.ofTheMonth')}
                  </Typography>
                </Button>
              </Grid>
            ))}
          </Grid>

          <Button
            variant="text"
            onClick={revealDayGrid}
            sx={{ color: 'text.secondary', textDecoration: 'underline', alignSelf: 'center' }}
          >
            {t('onboardingModal.otherDay')}
          </Button>
        </>
      ) : (
        <DayGrid selectedDay={selectedDay} onSelectDay={setSelectedDay} />
      )}

      {errorMessage && (
        <Alert severity="error" role="alert">
          {errorMessage}
        </Alert>
      )}
    </OnboardingStepLayout>
  );
};

export default BillingDayContent;
