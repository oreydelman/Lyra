import { Step, StepLabel, Stepper } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { ReconcileScreen } from '@/components/features/reconcile/useReconcileFlow';

const STEPS = ['balance', 'files', 'review', 'done'] as const;

const ACTIVE_STEP: Record<ReconcileScreen, number> = {
  confirm: 0,
  matched: STEPS.length,
  upload: 1,
  results: 2,
  categorize: 2,
  difference: 3,
  added: STEPS.length,
};

interface ReconcileStepperProps {
  screen: ReconcileScreen;
}

const ReconcileStepper = ({ screen }: ReconcileStepperProps) => {
  const { t } = useTranslation('reconcile');

  return (
    <Stepper activeStep={ACTIVE_STEP[screen]} alternativeLabel sx={{ px: 1, pb: 1 }}>
      {STEPS.map(step => (
        <Step key={step}>
          <StepLabel>{t(`steps.${step}`)}</StepLabel>
        </Step>
      ))}
    </Stepper>
  );
};

export default ReconcileStepper;
