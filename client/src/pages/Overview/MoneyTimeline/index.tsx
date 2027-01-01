import { ErrorState } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCashTimeline } from '@/hooks/entities/useCashTimeline';
import MoneyTimelineLayout from '@/pages/Overview/MoneyTimeline/MoneyTimelineLayout';
import MoneyTimelineSkeleton from '@/pages/Overview/MoneyTimeline/MoneyTimelineSkeleton';
import ShowMoreMonths from '@/pages/Overview/MoneyTimeline/ShowMoreMonths';
import TimelineChart from '@/pages/Overview/MoneyTimeline/TimelineChart';
import TimelineEmpty from '@/pages/Overview/MoneyTimeline/TimelineEmpty';
import TimelineLowestPoint from '@/pages/Overview/MoneyTimeline/TimelineLowestPoint';
import TimelineRows from '@/pages/Overview/MoneyTimeline/TimelineRows';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import EditTransactionDialog from '@/pages/Transactions/components/EditTransactionDialog';
import { TransactionDto } from '@/types/Transaction';
import { countCalendarWeeks } from '@/utils/entities/calendar';
import {
  findLowestPoint,
  MAX_TIMELINE_MONTHS,
  selectTimelineRange,
} from '@/utils/entities/cashTimeline';

interface MoneyTimelineProps {
  monthCount: number;
  showMoreMonths: () => void;
}

const MoneyTimeline = ({ monthCount, showMoreMonths }: MoneyTimelineProps) => {
  const { t } = useTranslation('overview');
  const { date, account } = useOverviewFilters();
  const { timeline, isError, isFetching, refetch } = useCashTimeline(account);
  const [highlightedDate, setHighlightedDate] = useState<string>();
  const [openedTransaction, setOpenedTransaction] = useState<TransactionDto>();

  if (!account || !timeline) {
    return isError && !isFetching ? (
      <ErrorState message={t('timeline.error')} onRetry={refetch} />
    ) : (
      <MoneyTimelineSkeleton month={date} />
    );
  }

  if (timeline.entries.length === 0) {
    return <TimelineEmpty accountId={account._id} />;
  }

  const { overdraftLimit } = account;
  const range = selectTimelineRange(timeline, monthCount);
  const lowest = findLowestPoint(range);

  return (
    <>
      <MoneyTimelineLayout
        weekCount={countCalendarWeeks(date)}
        lowestPoint={
          <TimelineLowestPoint
            lowest={lowest}
            today={range.today}
            overdraftLimit={overdraftLimit}
          />
        }
        chart={
          <TimelineChart
            range={range}
            lowest={lowest}
            overdraftLimit={overdraftLimit}
            onPointAtDay={setHighlightedDate}
          />
        }
        rows={
          <TimelineRows
            range={range}
            overdraftLimit={overdraftLimit}
            highlightedDate={highlightedDate}
            openTransaction={setOpenedTransaction}
          />
        }
        footer={
          monthCount < MAX_TIMELINE_MONTHS && (
            <ShowMoreMonths lastDay={range.lastDay} showMoreMonths={showMoreMonths} />
          )
        }
      />
      {openedTransaction && (
        <EditTransactionDialog
          isOpen
          closeDialog={() => setOpenedTransaction(undefined)}
          transaction={openedTransaction}
        />
      )}
    </>
  );
};

export default MoneyTimeline;
