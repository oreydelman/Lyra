import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { useCashTimeline } from '@/hooks/entities/useCashTimeline';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import { getTimelineLastDay } from '@/utils/entities/cashTimeline';

const MoneyTimelineTitle = ({ monthCount }: { monthCount: number }) => {
  const { t } = useTranslation('overview');
  const { account } = useOverviewFilters();
  const { timeline } = useCashTimeline(account);
  const today = timeline?.today ?? dayjs().format('YYYY-MM-DD');
  const month = dayjs(getTimelineLastDay(today, monthCount)).format('MMMM');

  return <>{t('timeline.until', { month })}</>;
};

export default MoneyTimelineTitle;
