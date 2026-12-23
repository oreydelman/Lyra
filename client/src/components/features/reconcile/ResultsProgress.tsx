import { fromCents } from '@lyra/shared';
import { Card, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { gapLevelOf } from '@/components/features/reconcile/reconcileTotals';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface ResultsProgressProps {
  differenceCents: number;
  explainedCents: number;
}

const ResultsProgress = ({ differenceCents, explainedCents }: ResultsProgressProps) => {
  const { t } = useTranslation('reconcile');
  const leftCents = differenceCents - explainedCents;
  const isClosed = gapLevelOf(leftCents) === 'match';
  const figures = [
    { key: 'gap', cents: differenceCents, color: 'warning.main' },
    { key: 'explained', cents: explainedCents, color: 'text.primary' },
    { key: 'left', cents: leftCents, color: isClosed ? 'success.main' : 'warning.main' },
  ];

  return (
    <Card variant="outlined" sx={{ p: 1.5 }} aria-live="polite">
      <Row justifyContent="space-between" spacing={1}>
        {figures.map(({ key, cents, color }) => (
          <Column key={key} alignItems="center" flex={1} minWidth={0}>
            <Typography variant="caption" color="text.secondary" textAlign="center">
              {t(`results.progress.${key}`)}
            </Typography>
            <CurrencyText value={fromCents(Math.abs(cents))} fontWeight={700} color={color} />
          </Column>
        ))}
      </Row>
    </Card>
  );
};

export default ResultsProgress;
