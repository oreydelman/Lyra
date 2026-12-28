import { collectUmbrellaIds, listSubsOf } from '@lyra/shared';

import EntityError from '@/components/entities/EntityError';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useCategories } from '@/hooks/entities/useCategories';
import { OpenCategoryDialog } from '@/pages/Categories/categoryDialog';
import CategoriesDesktopView from '@/pages/Categories/components/CategoriesDesktopView';
import CategoriesMobileView from '@/pages/Categories/components/CategoriesMobileView';
import CategoriesSkeleton from '@/pages/Categories/components/CategoriesSkeleton';
import CategoryCard from '@/pages/Categories/components/CategoryCard';
import CategoryTilesGrid from '@/pages/Categories/components/CategoryTilesGrid';
import MovingTile from '@/pages/Categories/components/MovingTile';
import UmbrellaCard from '@/pages/Categories/components/UmbrellaCard';
import { CategoryMoves } from '@/pages/Categories/useCategoryMoves';
import { CreatableCategoryType } from '@/types/Category';

interface CategoriesPageContentProps {
  openDialog: OpenCategoryDialog;
  moves: CategoryMoves;
}

const CategoriesPageContent = ({ openDialog, moves }: CategoriesPageContentProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { categories, expenseCategories, incomeCategories, isLoading, error, refetch } =
    useCategories();

  if (error) {
    return <EntityError entityName="categories" refetch={refetch} />;
  }

  if (isLoading) {
    return <CategoriesSkeleton />;
  }

  const umbrellaIds = collectUmbrellaIds(categories);
  const regularExpenseCategories = expenseCategories.filter(({ parentId }) => !parentId);
  const subCount = expenseCategories.length - regularExpenseCategories.length;

  const renderGrid = (type: CreatableCategoryType) => {
    const shown = type === 'Expense' ? regularExpenseCategories : incomeCategories;
    const umbrellas = shown.filter(({ _id }) => umbrellaIds.has(_id));

    return (
      <CategoryTilesGrid
        type={type}
        openCreateDialog={createType => openDialog({ kind: 'create', type: createType })}
        umbrellas={umbrellas.map(umbrella => (
          <UmbrellaCard
            key={umbrella._id}
            umbrella={umbrella}
            subs={listSubsOf(categories, umbrella._id)}
            openDialog={openDialog}
            moves={moves}
          />
        ))}
      >
        {shown
          .filter(({ _id }) => !umbrellaIds.has(_id))
          .map(category => (
            <MovingTile key={category._id} id={category._id}>
              <CategoryCard category={category} openDialog={openDialog} moves={moves} />
            </MovingTile>
          ))}
      </CategoryTilesGrid>
    );
  };

  if (isSmallScreen) {
    return (
      <CategoriesMobileView
        counts={{ Expense: regularExpenseCategories.length, Income: incomeCategories.length }}
        subCount={subCount}
        renderGrid={renderGrid}
      />
    );
  }

  return (
    <CategoriesDesktopView expenseGrid={renderGrid('Expense')} incomeGrid={renderGrid('Income')} />
  );
};

export default CategoriesPageContent;
