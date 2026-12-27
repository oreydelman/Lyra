import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useEffect } from 'react';

import { fetchApi } from '@/hooks/common/useFetch';
import { getBalanceForecastRequest } from '@/hooks/entities/useBalanceForecast';
import { getTransactionCalendarRequest } from '@/hooks/entities/useTransactionCalendar';
import { getTransactionSummaryRequest } from '@/hooks/entities/useTransactionSummary';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';

const DELAY_AFTER_MONTH_OPENS_MS = 1000;

export const usePrefetchAdjacentOverviews = (isEnabled: boolean) => {
  const queryClient = useQueryClient();
  const { date, account } = useOverviewFilters();
  const month = date.format('YYYY-MM');
  const accountId = account?._id;

  useEffect(() => {
    if (!isEnabled || !account) {
      return undefined;
    }

    const prefetchAdjacentMonths = () =>
      [date.subtract(1, 'month'), date.add(1, 'month')].forEach(adjacent => {
        const year = adjacent.year();
        const apiMonth = adjacent.month() + 1;
        const requests: { url: string; queryKey: unknown[] }[] = [
          getTransactionSummaryRequest(year, apiMonth, account._id),
          getTransactionCalendarRequest(adjacent, account._id),
        ];

        if (!adjacent.isBefore(dayjs(), 'month')) {
          requests.push(getBalanceForecastRequest(year, apiMonth, account));
        }

        requests.forEach(
          ({ url, queryKey }) =>
            void queryClient.prefetchQuery({ queryKey, queryFn: () => fetchApi(url) })
        );
      });

    const timer = setTimeout(prefetchAdjacentMonths, DELAY_AFTER_MONTH_OPENS_MS);

    return () => clearTimeout(timer);
    // The strings stand for date and account, which are new objects after every change or refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, accountId, isEnabled]);
};
