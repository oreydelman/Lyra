import { Button, DialogActions, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ResultMark from '@/components/features/reconcile/ResultMark';
import StepContent from '@/components/features/reconcile/StepContent';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import VerifiedStamp from '@/components/features/reconcile/VerifiedStamp';

interface AddedStepProps {
  outcome: ReconcileFlow['outcome'];
  closeDialog: () => void;
}

const AddedStep = ({ outcome, closeDialog }: AddedStepProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();

  return (
    <>
      <StepContent alignItems="center" textAlign="center">
        <ResultMark tone="success" />
        <Typography variant="h5" fontWeight={700}>
          {outcome?.added ? t('added.title', { count: outcome.added }) : t('added.updated')}
        </Typography>
        <Typography color="text.secondary">
          {t('added.body', { balance: money(outcome?.balance ?? 0) })}
        </Typography>
        <VerifiedStamp date={new Date()} />
      </StepContent>
      <DialogActions>
        <Button variant="contained" onClick={closeDialog}>
          {t('added.done')}
        </Button>
      </DialogActions>
    </>
  );
};

export default AddedStep;
