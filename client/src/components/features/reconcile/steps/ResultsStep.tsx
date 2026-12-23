import { toCents } from '@lyra/shared';
import { Button, DialogActions, Typography } from '@mui/material';
import { RHFSelect } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CardTotalsLine from '@/components/features/reconcile/CardTotalsLine';
import DateShiftedPairs from '@/components/features/reconcile/DateShiftedPairs';
import ExtraRows from '@/components/features/reconcile/ExtraRows';
import { formatShortDay } from '@/components/features/reconcile/formatDay';
import MissingRowGroup from '@/components/features/reconcile/MissingRowGroup';
import Note from '@/components/features/reconcile/Note';
import PairCard from '@/components/features/reconcile/PairCard';
import { groupMissingRows } from '@/components/features/reconcile/reconcileTotals';
import ResultsProgress from '@/components/features/reconcile/ResultsProgress';
import ResultsWarnings from '@/components/features/reconcile/ResultsWarnings';
import StepContent from '@/components/features/reconcile/StepContent';
import { ReconcileFlow, ReconcileForm } from '@/components/features/reconcile/useReconcileFlow';
import { PaymentMethodDto } from '@/types/PaymentMethod';
import { getPaymentMethodDisplayName } from '@/utils/entities/paymentMethod';

interface ResultsStepProps {
  flow: ReconcileFlow;
  cards: PaymentMethodDto[];
}

const ResultsStep = ({ flow, cards }: ResultsStepProps) => {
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

  const { lyraBalance, matchedCount, dateShifted, suggestions, cardBills, cardTotals } = comparison;
  const { charged, upcoming, installments } = groupMissingRows(flow.missingRows);
  const differenceCents = toCents(lyraBalance) - toCents(getValues('bankBalance') ?? 0);
  const hasCardFile = !!cardTotals;
  const openQuestions = suggestions.filter(pair => !flow.answers.has(pair.id)).length;
  const changeCount = selectedRows.length;

  const continueLabel = () => {
    if (changeCount) {
      return t('results.next', { count: changeCount });
    }

    return flow.hasOtherChanges ? t('results.apply') : t('results.continue');
  };

  return (
    <>
      <StepContent>
        <ResultsProgress differenceCents={differenceCents} explainedCents={flow.explainedCents} />
        {cardTotals && <CardTotalsLine totals={cardTotals} />}
        {comparison.skippedCount > 0 && comparison.checkpointDate && (
          <Typography variant="caption" color="text.secondary">
            {t('results.skipped', {
              count: comparison.skippedCount,
              date: formatShortDay(comparison.checkpointDate),
            })}
          </Typography>
        )}
        <ResultsWarnings
          isNotFinal={hasCardFile && !comparison.isFinal}
          isCoverageIncomplete={comparison.isCoverageIncomplete}
        />
        {cards.length > 1 && hasCardFile && (
          <RHFSelect
            name="cardId"
            label={t('results.card')}
            options={cards.map(card => ({
              value: card._id,
              label: getPaymentMethodDisplayName(card, tPaymentMethods),
            }))}
          />
        )}
        {matchedCount > 0 && (
          <Typography variant="body2" color="text.secondary">
            {comparison.isFinal
              ? t('results.matched', { count: matchedCount })
              : t('results.matchedNotFinal', { count: matchedCount })}
          </Typography>
        )}
        <DateShiftedPairs pairs={dateShifted} flow={flow} />
        {suggestions.length > 0 && (
          <Column spacing={1}>
            <Column>
              <Typography fontWeight={700}>{t('results.suggestions')}</Typography>
              <Typography variant="caption" color="text.secondary">
                {t('results.suggestionsHint')}
              </Typography>
            </Column>
            {suggestions.map(pair => (
              <PairCard key={pair.id} pair={pair} flow={flow} />
            ))}
          </Column>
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
        {upcoming.length > 0 && <Note>{t('results.unbilledNote')}</Note>}
        <ExtraRows flow={flow} />
        <MissingRowGroup
          title={t('results.installments')}
          hint={t('results.installmentsHint')}
          rows={installments}
          flow={flow}
        />
        {cardBills.length > 0 && (
          <Typography variant="caption" color="text.secondary">
            {t('results.cardBills', {
              count: cardBills.length,
              dates: cardBills.map(row => formatShortDay(row.date)).join(', '),
            })}
          </Typography>
        )}
        {openQuestions > 0 && (
          <Typography variant="caption" color="text.secondary">
            {t('results.openQuestions', { count: openQuestions })}
          </Typography>
        )}
      </StepContent>
      <DialogActions>
        <Button color="inherit" onClick={() => flow.goTo('upload')}>
          {t('ui.back')}
        </Button>
        <Button
          variant="contained"
          loading={flow.isComparing || flow.isAdding}
          onClick={flow.continueFromResults}
        >
          {continueLabel()}
        </Button>
      </DialogActions>
    </>
  );
};

export default ResultsStep;
