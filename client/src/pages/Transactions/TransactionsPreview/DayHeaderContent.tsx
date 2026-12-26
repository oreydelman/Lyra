import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { DAY_HEADER_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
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
    <ListRowLayout
      {...DAY_HEADER_ROW}
      title={label}
      value={isTotalShown && <CurrencyText variant="inherit" value={group.expenseTotal} />}
    />
  );
};

export default DayHeaderContent;
