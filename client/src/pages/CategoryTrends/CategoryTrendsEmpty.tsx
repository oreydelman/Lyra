import InsightsIcon from '@mui/icons-material/Insights';
import { EmptyState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';


const CategoryTrendsEmpty = () => {
  const { t } = useTranslation('categoryTrends');

  return (
    <EmptyState
      icon={InsightsIcon}
      title={t('empty.title')}
      description={t('empty.description')}
    />
  );
};

export default CategoryTrendsEmpty;
