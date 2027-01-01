import dayjs, { Dayjs } from 'dayjs';

import { useGhosts } from '@/hooks/entities/useGoals';

// "הפרשתי" saves with today's date, so in any other month the payment would land out of sight.
export const useCurrentMonthGhosts = (selectedMonth: Dayjs) => {
  const isCurrentMonth = selectedMonth.isSame(dayjs(), 'month');

  return useGhosts(isCurrentMonth ? selectedMonth.format('YYYY-MM') : undefined);
};
