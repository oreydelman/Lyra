import { Typography } from '@mui/material';
import { usePageHeader } from '@oreydelman/myui/shell';
import { ErrorState } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import MoveExpensesPageLayout from '@/pages/Categories/MoveExpenses/MoveExpensesPageLayout';
import MoveExpensesPanel from '@/pages/Categories/MoveExpenses/MoveExpensesPanel';
import MoveExpensesSkeleton from '@/pages/Categories/MoveExpenses/MoveExpensesSkeleton';

// Works from any expense category, though only an umbrella's menu opens it for now.
const MoveExpenses = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation('categories');
  const getCategoryPath = useCategoryPath();
  const { categories, isLoading, error, refetch } = useCategories();

  const category = categories.find(({ _id, type }) => _id === id && type === 'Expense');
  const title = category ? getCategoryPath(category) : t('actions.moveExpenses');

  usePageHeader(title);

  if (isLoading) {
    return (
      <MoveExpensesPageLayout title={title}>
        <MoveExpensesSkeleton />
      </MoveExpensesPageLayout>
    );
  }

  if (error) {
    return (
      <MoveExpensesPageLayout title={title}>
        <ErrorState message={t('moveExpenses.loadError')} onRetry={refetch} />
      </MoveExpensesPageLayout>
    );
  }

  return (
    <MoveExpensesPageLayout title={title}>
      {category ? (
        <MoveExpensesPanel key={category._id} category={category} />
      ) : (
        <Typography color="text.secondary">{t('moveExpenses.notFound')}</Typography>
      )}
    </MoveExpensesPageLayout>
  );
};

export default MoveExpenses;
