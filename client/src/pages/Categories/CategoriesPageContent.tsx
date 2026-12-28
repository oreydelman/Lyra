import EntityError from '@/components/entities/EntityError';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useCategories } from '@/hooks/entities/useCategories';
import CategoriesDesktopView from '@/pages/Categories/components/CategoriesDesktopView';
import CategoriesMobileView from '@/pages/Categories/components/CategoriesMobileView';
import CategoriesSkeleton from '@/pages/Categories/components/CategoriesSkeleton';
import CategoryCard from '@/pages/Categories/components/CategoryCard';
import CategoryTilesGrid from '@/pages/Categories/components/CategoryTilesGrid';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoriesPageContentProps {
  selectCategory: (category: CategoryDto) => void;
  openCreateDialog: (type: CreatableCategoryType) => void;
}

const CategoriesPageContent = ({
  selectCategory,
  openCreateDialog,
}: CategoriesPageContentProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { expenseCategories, incomeCategories, isLoading, error, refetch } = useCategories();

  if (error) {
    return <EntityError entityName="categories" refetch={refetch} />;
  }

  if (isLoading) {
    return <CategoriesSkeleton />;
  }

  const renderGrid = (type: CreatableCategoryType) => (
    <CategoryTilesGrid type={type} openCreateDialog={openCreateDialog}>
      {(type === 'Expense' ? expenseCategories : incomeCategories).map(category => (
        <CategoryCard key={category._id} category={category} selectCategory={selectCategory} />
      ))}
    </CategoryTilesGrid>
  );

  if (isSmallScreen) {
    return (
      <CategoriesMobileView
        counts={{ Expense: expenseCategories.length, Income: incomeCategories.length }}
        renderGrid={renderGrid}
      />
    );
  }

  return (
    <CategoriesDesktopView expenseGrid={renderGrid('Expense')} incomeGrid={renderGrid('Income')} />
  );
};

export default CategoriesPageContent;
