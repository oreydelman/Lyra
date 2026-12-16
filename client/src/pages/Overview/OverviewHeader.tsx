import { usePageHeader } from '@oreydelman/myui/shell';
import { useTranslation } from 'react-i18next';

import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';

const OverviewHeader = () => {
  const { t } = useTranslation('overview');
  const { date, setDate } = useOverviewFilters();

  usePageHeader(t('pageTitle'));
  useNavBarMonth(date, setDate);

  return null;
};

export default OverviewHeader;
