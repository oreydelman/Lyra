import { ReconcilePair } from '@lyra/shared';
import { Button, Divider, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ExpandableSection } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import PairCauses from '@/components/features/reconcile/PairCauses';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface DateShiftedPairsProps {
  pairs: ReconcilePair[];
  flow: ReconcileFlow;
}

const DateShiftedPairs = ({ pairs, flow }: DateShiftedPairsProps) => {
  const { t } = useTranslation('reconcile');

  if (pairs.length === 0) {
    return null;
  }

  return (
    <ExpandableSection title={t('results.dateShifted', { count: pairs.length })}>
      <Typography variant="caption" color="text.secondary">
        {t('results.dateShiftedHint')}
      </Typography>
      <Column spacing={1} divider={<Divider />}>
        {pairs.map(pair => {
          const isLinked = flow.answers.get(pair.id) !== 'no';
          const [file] = pair.files;

          return (
            <Row key={pair.id} alignItems="center" spacing={1}>
              <Column flex={1} minWidth={0} spacing={0.5}>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                  {file.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {t('results.datesPair', {
                    file: formatShortDay(file.date),
                    lyra: formatShortDay(pair.lyra[0].date),
                  })}
                </Typography>
                <PairCauses pair={pair} />
              </Column>
              <CurrencyText value={-file.amount} variant="body2" />
              <Button
                size="small"
                color="inherit"
                onClick={() => flow.answerPair(pair.id, isLinked ? 'no' : 'yes')}
              >
                {isLinked ? t('results.unlink') : t('results.relink')}
              </Button>
            </Row>
          );
        })}
      </Column>
    </ExpandableSection>
  );
};

export default DateShiftedPairs;
