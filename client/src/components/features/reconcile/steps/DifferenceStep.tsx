import { fromCents, toCents } from '@lyra/shared';
import { Button, Card, DialogActions, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import GapNotice from '@/components/features/reconcile/GapNotice';
import Note from '@/components/features/reconcile/Note';
import { gapLevelOf } from '@/components/features/reconcile/reconcileTotals';
import ResultMark from '@/components/features/reconcile/ResultMark';
import StepContent from '@/components/features/reconcile/StepContent';
import { useMoney } from '@/components/features/reconcile/useMoney';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';

interface DifferenceStepProps {
  flow: ReconcileFlow;
  closeDialog: () => void;
}

const DifferenceStep = ({ flow, closeDialog }: DifferenceStepProps) => {
  const { t } = useTranslation('reconcile');
  const money = useMoney();
  const { getValues } = useFormContext<ReconcileForm>();
  const remaining = flow.outcome?.remaining ?? 0;
  const remainingCents = toCents(remaining);
  const isAlmost = gapLevelOf(remainingCents) === 'almost';
  const reasons = [
    ...(flow.comparison?.hasTodayRows ? (['today'] as const) : []),
    'pending',
    'fees',
    'coverage',
  ] as const;

  return (
    <>
      <StepContent>
        <Column alignItems="center" textAlign="center" spacing={1}>
          <ResultMark tone="warning" />
          <Typography variant="h5" fontWeight={700}>
            {t('difference.title')}
          </Typography>
        </Column>
        <GapNotice
          differenceCents={remainingCents}
          bankCents={toCents(getValues('bankBalance') ?? 0)}
        />
        {isAlmost && (
          <Note tone="warning">
            {t('almost.body', { amount: money(fromCents(Math.abs(remainingCents))) })}
          </Note>
        )}
        <Card variant="outlined" sx={{ p: 2 }}>
          <Typography fontWeight={700}>{t('difference.reasonsTitle')}</Typography>
          <ul>
            {reasons.map(reason => (
              <Typography component="li" variant="body2" color="text.secondary" key={reason}>
                {t(`difference.${reason}`)}
              </Typography>
            ))}
          </ul>
        </Card>
        <Card variant="outlined" sx={{ p: 2 }}>
          <Column spacing={1} alignItems="flex-start">
            <Typography fontWeight={700}>{t('balancing.title')}</Typography>
            <Typography variant="body2" color="text.secondary">
              {t('balancing.offer')}
            </Typography>
            <Button
              variant="outlined"
              color="secondary"
              loading={flow.isBalancing}
              onClick={() => flow.addBalancingEntry(remaining)}
            >
              {t('balancing.add', { amount: money(Math.abs(remaining)) })}
            </Button>
          </Column>
        </Card>
      </StepContent>
      <DialogActions>
        <Button color="inherit" onClick={closeDialog}>
          {t('difference.close')}
        </Button>
        {isAlmost ? (
          <Button variant="contained" onClick={flow.acceptDifference} loading={flow.isVerifying}>
            {t('almost.verify')}
          </Button>
        ) : (
          <Button variant="contained" onClick={flow.uploadAnotherFile}>
            {t('difference.another')}
          </Button>
        )}
      </DialogActions>
    </>
  );
};

export default DifferenceStep;
