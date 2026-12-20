import { toCents } from '@lyra/shared';
import { Button, Card, DialogActions, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { isCloseEnough } from '@/components/features/reconcile/reconcileTotals';
import ResultMark from '@/components/features/reconcile/ResultMark';
import StepContent from '@/components/features/reconcile/StepContent';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';

interface DifferenceStepProps {
  flow: ReconcileFlow;
  closeDialog: () => void;
}

const REASONS = ['pending', 'fees', 'coverage'] as const;

const DifferenceStep = ({ flow, closeDialog }: DifferenceStepProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const remaining = flow.outcome?.remaining ?? 0;
  const isAcceptable = isCloseEnough(toCents(remaining));

  return (
    <>
      <StepContent alignItems="center" textAlign="center">
        <ResultMark tone="warning" />
        <Typography variant="h5" fontWeight={700}>
          {t('difference.title', { amount: money(remaining) })}
        </Typography>
        <Typography color="text.secondary">{t('difference.body')}</Typography>
        <Card variant="outlined" sx={{ alignSelf: 'stretch', p: 2, textAlign: 'start' }}>
          <Typography fontWeight={700}>{t('difference.reasonsTitle')}</Typography>
          <ul>
            {REASONS.map(reason => (
              <Typography component="li" variant="body2" color="text.secondary" key={reason}>
                {t(`difference.${reason}`)}
              </Typography>
            ))}
          </ul>
        </Card>
      </StepContent>
      <DialogActions>
        {isAcceptable ? (
          <>
            <Button color="inherit" onClick={flow.uploadAnotherFile}>
              {t('difference.another')}
            </Button>
            <Button variant="contained" onClick={flow.acceptDifference} loading={flow.isVerifying}>
              {t('accept')}
            </Button>
          </>
        ) : (
          <>
            <Button color="inherit" onClick={closeDialog}>
              {t('difference.close')}
            </Button>
            <Button variant="contained" onClick={flow.uploadAnotherFile}>
              {t('difference.another')}
            </Button>
          </>
        )}
      </DialogActions>
    </>
  );
};

export default DifferenceStep;
