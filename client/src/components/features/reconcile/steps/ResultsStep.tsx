import { toCents } from '@lyra/shared';
import { Alert, Button, DialogActions, Typography } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { ExpandableSection } from '@oreydelman/myui/ui';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BackButton from '@/components/features/reconcile/BackButton';
import DifferenceSummary from '@/components/features/reconcile/DifferenceSummary';
import ExtraRows from '@/components/features/reconcile/ExtraRows';
import MissingRowGroup from '@/components/features/reconcile/MissingRowGroup';
import MissingRowList from '@/components/features/reconcile/MissingRowList';
import { groupMissingRows, sumChargedCents } from '@/components/features/reconcile/reconcileTotals';
import StepContent from '@/components/features/reconcile/StepContent';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { getPaymentMethodDisplayName } from '@/utils/entities/paymentMethod';

interface ResultsStepProps {
  flow: ReconcileFlow;
  cards: PaymentMethodDto[];
  closeDialog: () => void;
}

const ResultsStep = ({ flow, cards, closeDialog }: ResultsStepProps) => {
  const { t } = useTranslation('reconcile');
  const { t: tPaymentMethods } = useTranslation('paymentMethods');
  const { getValues } = useFormContext<ReconcileForm>();
  const cardId = useWatch<ReconcileForm, 'cardId'>({ name: 'cardId' });
  const { comparison, selectedRows, changeCard } = flow;

  useEffect(() => {
    if (comparison && cardId && cardId !== comparison.cardId) {
      changeCard(cardId);
    }
    // Only a new card choice may recompare; other dependencies would repeat a failed request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId]);

  if (!comparison) {
    return null;
  }

  const { missing, extra, lyraBalance, isCoverageIncomplete } = comparison;
  const { charged, upcoming, installments, beforeCheckpoint } = groupMissingRows(missing);
  const differenceCents = toCents(lyraBalance) - toCents(getValues('bankBalance') ?? 0);

  return (
    <>
      <StepContent>
        <BackButton goBack={() => flow.goTo('upload')} />
        <Typography variant="h6" fontWeight={700}>
          {missing.length ? t('results.found', { count: missing.length }) : t('results.nothing')}
        </Typography>
        {missing.length ? (
          <DifferenceSummary
            differenceCents={differenceCents}
            explainedCents={sumChargedCents(selectedRows)}
          />
        ) : (
          <Typography variant="body2" color="text.secondary">
            {t('results.nothingBody')}
          </Typography>
        )}
        {isCoverageIncomplete && <Alert severity="warning">{t('results.coverage')}</Alert>}
        {cards.length > 1 && missing.length > 0 && (
          <RHFSelect
            name="cardId"
            label={t('results.card')}
            options={cards.map(card => ({
              value: card._id,
              label: getPaymentMethodDisplayName(card, tPaymentMethods),
            }))}
          />
        )}
        <MissingRowGroup
          title={t('results.charged')}
          hint={t('results.chargedHint')}
          rows={charged}
          flow={flow}
        />
        <MissingRowGroup
          title={t('results.upcoming')}
          hint={t('results.upcomingHint')}
          rows={upcoming}
          flow={flow}
        />
        <MissingRowGroup
          title={t('results.installments')}
          hint={t('results.installmentsHint')}
          rows={installments}
          flow={flow}
        />
        {beforeCheckpoint.length > 0 && (
          <ExpandableSection
            title={t('results.beforeCheckpoint', { count: beforeCheckpoint.length })}
          >
            <Typography variant="caption" color="text.secondary">
              {t('results.beforeCheckpointHint')}
            </Typography>
            <MissingRowList rows={beforeCheckpoint} flow={flow} />
          </ExpandableSection>
        )}
        <ExtraRows rows={extra} />
      </StepContent>
      <DialogActions>
        <Button color="inherit" onClick={flow.uploadAnotherFile}>
          {t('results.another')}
        </Button>
        {missing.length > 0 ? (
          <Button
            variant="contained"
            disabled={selectedRows.length === 0}
            loading={flow.isComparing}
            onClick={() => flow.goTo('categorize')}
          >
            {t('results.next', { count: selectedRows.length })}
          </Button>
        ) : (
          <Button variant="contained" onClick={closeDialog}>
            {t('results.close')}
          </Button>
        )}
      </DialogActions>
    </>
  );
};

export default ResultsStep;
