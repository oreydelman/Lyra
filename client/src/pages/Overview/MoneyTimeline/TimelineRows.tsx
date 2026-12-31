import { Typography } from '@mui/material';
import dayjs from 'dayjs';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import TimelineBalance from '@/pages/Overview/MoneyTimeline/TimelineBalance';
import TimelineEntryRow from '@/pages/Overview/MoneyTimeline/TimelineEntryRow';
import TimelineMonthHeading from '@/pages/Overview/MoneyTimeline/TimelineMonthHeading';
import TimelineToday from '@/pages/Overview/MoneyTimeline/TimelineToday';
import { CashTimelineEntryDto } from '@/types/CashTimeline';
import { TransactionDto } from '@/types/Transaction';
import {
  getBalanceStatus,
  groupEntriesByMonth,
  TimelineRange,
} from '@/utils/entities/cashTimeline';

interface TimelineRowsProps {
  range: TimelineRange;
  overdraftLimit?: number | null;
  highlightedDate?: string;
  openTransaction: (transaction: TransactionDto) => void;
}

const TimelineRows = ({
  range: { today, currentBalance, entries, lastDay },
  overdraftLimit,
  highlightedDate,
  openTransaction,
}: TimelineRowsProps) => {
  const { t } = useTranslation('overview');
  // What is still expected today belongs right under today's balance, before the month's heading.
  const expectedToday = entries.filter(({ date }) => date === today);
  const later = entries.filter(({ date }) => date !== today);

  const renderEntry = (entry: CashTimelineEntryDto, previousDate?: string) => (
    <TimelineEntryRow
      key={entry.id}
      entry={entry}
      status={getBalanceStatus(entry.balance, overdraftLimit)}
      isDateShown={entry.date !== previousDate}
      isHighlighted={entry.date === highlightedDate}
      openTransaction={openTransaction}
    />
  );

  return (
    <>
      <TimelineToday
        today={today}
        isHighlighted={highlightedDate === today}
        balance={
          <TimelineBalance
            balance={currentBalance}
            status={getBalanceStatus(currentBalance, overdraftLimit)}
            isNow
          />
        }
      />
      {expectedToday.map(entry => renderEntry(entry, today))}
      {groupEntriesByMonth(later).map(({ month, entries: monthEntries }) => (
        <Fragment key={month}>
          <TimelineMonthHeading month={month} />
          {monthEntries.map((entry, index) => renderEntry(entry, monthEntries[index - 1]?.date))}
        </Fragment>
      ))}
      {entries.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ gridColumn: '1 / 3', py: 1.5 }}>
          {t('timeline.nothingUntil', { month: dayjs(lastDay).format('MMMM') })}
        </Typography>
      )}
    </>
  );
};

export default TimelineRows;
