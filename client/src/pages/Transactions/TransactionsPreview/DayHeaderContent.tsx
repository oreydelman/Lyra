import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { formatDayLabel, TransactionDayGroup } from '@/utils/entities/transactionDays';

interface DayHeaderContentProps {
  group: TransactionDayGroup;
  // A single transaction's total only repeats the amount shown on its own row.
  isTotalHiddenForSingleTransaction?: boolean;
}

const DayHeaderContent = ({
  group,
  isTotalHiddenForSingleTransaction = false,
}: DayHeaderContentProps) => {
  const { t, i18n } = useTranslation('transactions');
  const dayLabel = formatDayLabel(group.dayKey, i18n.language);
  const label = group.isContinued ? `${dayLabel} · ${t('day.continued')}` : dayLabel;
  const isTotalShown =
    group.expenseTotal > 0 && !(isTotalHiddenForSingleTransaction && group.transactionCount === 1);

  return (
    <Row alignItems="center" justifyContent="space-between" sx={{ gap: 2 }}>
      <Typography variant="caption" color="text.secondary" fontWeight={700} noWrap>
        {label}
      </Typography>
      {isTotalShown && (
        <CurrencyText
          variant="caption"
          color="text.secondary"
          fontWeight={700}
          value={group.expenseTotal}
        />
      )}
    </Row>
  );
};

export default DayHeaderContent;
