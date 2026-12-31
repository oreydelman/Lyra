import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import TimelineEntryButton, {
  TimelineRowState,
} from '@/pages/Overview/MoneyTimeline/TimelineEntryButton';
import { TimelineTransactionDto } from '@/types/CashTimeline';
import { TransactionDto } from '@/types/Transaction';

interface TimelineTransactionRowProps extends TimelineRowState {
  entry: TimelineTransactionDto;
  openTransaction: (transaction: TransactionDto) => void;
}

const TimelineTransactionRow = ({
  entry,
  openTransaction,
  ...rowState
}: TimelineTransactionRowProps) => {
  const { t } = useTranslation('overview');
  const { transaction, isOverdue } = entry;
  const { type, date, frequency, installment } = transaction;

  // One note at most, the one that says the most about the row.
  const getNote = () => {
    if (isOverdue && date) {
      return t('timeline.waitingSince', { date: dayjs(date).format(t('timeline.dateFormat')) });
    }

    if (installment) {
      return t('timeline.installment', { number: installment.number, total: installment.count });
    }

    if (type === 'Transfer') {
      return t('timeline.transfer');
    }

    return frequency === 'Bimonthly' || frequency === 'Yearly'
      ? t(`timeline.frequency.${frequency}`)
      : undefined;
  };

  return (
    <TimelineEntryButton
      {...rowState}
      entry={entry}
      title={transaction.name || t(`timeline.unnamed.${type}`)}
      note={getNote()}
      onClick={() => openTransaction(transaction)}
    />
  );
};

export default TimelineTransactionRow;
