import { ReconcilePair } from '@lyra/shared';
import { Card, Checkbox, Divider, FormControlLabel, Typography } from '@mui/material';
import { SegmentedToggle } from '@oreydelman/myui/inputs';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import PairCauses from '@/components/features/reconcile/PairCauses';
import PairSide from '@/components/features/reconcile/PairSide';
import { canUpdateLyra, PairAnswer } from '@/components/features/reconcile/reconcileTotals';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';

interface PairCardProps {
  pair: ReconcilePair;
  flow: ReconcileFlow;
}

const PairCard = ({ pair, flow }: PairCardProps) => {
  const { t } = useTranslation('reconcile');
  const answer = flow.answers.get(pair.id);
  const fileLabel = t(pair.files[0]?.source === 'bank' ? 'pairs.inBankFile' : 'pairs.inCardFile');

  return (
    <Card variant="outlined" sx={{ p: 1.5 }}>
      <Column spacing={1}>
        <Typography fontWeight={700}>
          {t(`pairs.question.${pair.kind}`, { count: pair.dayDiff })}
        </Typography>
        <Row spacing={1.5} divider={<Divider orientation="vertical" flexItem />}>
          <PairSide label={fileLabel} rows={pair.files} />
          <PairSide label={t('pairs.inLyra')} rows={pair.lyra} />
        </Row>
        <PairCauses pair={pair} />
        <SegmentedToggle<PairAnswer | 'open'>
          ariaLabel={t(`pairs.question.${pair.kind}`, { count: pair.dayDiff })}
          value={answer ?? 'open'}
          onChange={value => value !== 'open' && flow.answerPair(pair.id, value)}
          options={[
            { value: 'yes', label: t('pairs.yes') },
            { value: 'no', label: t('pairs.no') },
          ]}
          equalWidth
        />
        {answer === 'yes' && canUpdateLyra(pair) && (
          <FormControlLabel
            control={
              <Checkbox
                checked={flow.updatedPairIds.has(pair.id)}
                onChange={() => flow.toggleUpdate(pair.id)}
              />
            }
            label={<Typography variant="body2">{t('pairs.update')}</Typography>}
          />
        )}
      </Column>
    </Card>
  );
};

export default PairCard;
