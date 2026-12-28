import DoneAllIcon from '@mui/icons-material/DoneAll';
import { Column } from '@oreydelman/myui/layout';
import { EmptyState, ErrorState, UndoSnackbar } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { useInViewTrigger } from '@/hooks/common/useInViewTrigger';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useMovableExpenses } from '@/hooks/entities/useMovableExpenses';
import ExpenseMonthSection from '@/pages/Categories/MoveExpenses/ExpenseMonthSection';
import FoldAway from '@/pages/Categories/MoveExpenses/FoldAway';
import { groupByMonth } from '@/pages/Categories/MoveExpenses/groupByMonth';
import MoveExpensesSkeleton from '@/pages/Categories/MoveExpenses/MoveExpensesSkeleton';
import MoveTargets from '@/pages/Categories/MoveExpenses/MoveTargets';
import { useMoveSelection } from '@/pages/Categories/MoveExpenses/useMoveSelection';
import { CategoryDto } from '@/types/Category';
import { listMoveTargets } from '@/utils/entities/categoryTree';

const MoveExpensesPanel = ({ category }: { category: CategoryDto }) => {
  const { t } = useTranslation('categories');
  const { t: tCommon } = useTranslation('common');
  const getCategoryName = useCategoryName();
  const { categories } = useCategories();
  const { expenses, isLoading, error, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useMovableExpenses(category._id);
  const selection = useMoveSelection(category._id);
  const loadMoreRef = useInViewTrigger(fetchNextPage, hasNextPage && !isFetchingNextPage);

  if (isLoading) {
    return <MoveExpensesSkeleton />;
  }

  if (error && expenses.length === 0) {
    return <ErrorState message={t('moveExpenses.loadError')} onRetry={refetch} />;
  }

  const selectedCount = selection.selectedIds.size;
  const isAllSelected = selectedCount === expenses.length;

  const toggleAll = () =>
    isAllSelected ? selection.clear() : selection.selectAll(expenses.map(({ _id }) => _id));

  return (
    <>
      {expenses.length === 0 ? (
        <EmptyState
          icon={DoneAllIcon}
          title={t('moveExpenses.emptyTitle')}
          description={t('moveExpenses.emptyDescription', { name: getCategoryName(category) })}
        />
      ) : (
        <Column>
          <FoldAway
            items={groupByMonth(expenses).map(month => ({
              key: month.period,
              content: (
                <ExpenseMonthSection
                  month={month}
                  selectedIds={selection.selectedIds}
                  onToggle={selection.toggle}
                />
              ),
            }))}
          />
          {hasNextPage && (
            <Column ref={loadMoreRef} sx={{ pb: 2 }}>
              <MoveExpensesSkeleton rowCount={2} />
            </Column>
          )}
          <MoveTargets
            targets={listMoveTargets(categories, category._id)}
            selectedCount={selectedCount}
            isMoving={selection.isMoving}
            isAllSelected={isAllSelected}
            onToggleAll={toggleAll}
            onMove={selection.moveTo}
          />
        </Column>
      )}
      <UndoSnackbar
        open={!!selection.lastMove}
        actionKey={selection.lastMove?.transactionIds[0]}
        message={selection.lastMove?.message ?? ''}
        undoLabel={tCommon('buttons.undo')}
        onUndo={selection.undoLastMove}
        onExpire={selection.forgetLastMove}
        // At the top, so the next expenses can be moved while it is still open.
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ bottom: { xs: 'auto', md: 'auto' } }}
      />
    </>
  );
};

export default MoveExpensesPanel;
