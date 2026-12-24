import { ReconcileExtraRow } from '@lyra/shared';
import { Typography } from '@mui/material';
import { SegmentedToggle } from '@oreydelman/myui/inputs';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { formatShortDay } from '@/components/features/reconcile/formatDay';
import { ExtraChoice } from '@/components/features/reconcile/reconcileTotals';
import { ReconcileFlow } from '@/components/features/reconcile/useReconcileFlow';
import CurrencyText from '@/components/shared/ui/CurrencyText';

interface ExtraRowItemProps {
  row: ReconcileExtraRow;
  flow: ReconcileFlow;
}

const ExtraRowItem = ({ row, flow }: ExtraRowItemProps) => {
  const { t } = useTranslation('reconcile');
  const canMove = row.source === 'card' && !!flow.comparison?.bankMethodId;
  const choices: ExtraChoice[] = canMove ? ['move', 'delete', 'keep'] : ['delete', 'keep'];

  return (
    <Column spacing={1}>
      <Row alignItems="center" spacing={1}>
        <Column flex={1} minWidth={0}>
          <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
            {row.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatShortDay(row.date)}
          </Typography>
        </Column>
        <CurrencyText value={-row.amount} variant="body2" fontWeight={600} />
      </Row>
      <Typography variant="caption" color="text.secondary">
        {t(canMove ? 'extra.questionCard' : 'extra.questionBank')}
      </Typography>
      <SegmentedToggle<ExtraChoice>
        ariaLabel={t(canMove ? 'extra.questionCard' : 'extra.questionBank')}
        value={flow.extraChoices.get(row.id) ?? 'keep'}
        onChange={choice => flow.chooseExtra(row.id, choice)}
        options={choices.map(choice => ({ value: choice, label: t(`extra.${choice}`) }))}
        equalWidth
      />
    </Column>
  );
};

export default ExtraRowItem;
