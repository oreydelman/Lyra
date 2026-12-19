import EntityError from '@/components/entities/EntityError';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useCategories } from '@/hooks/entities/useCategories';
import CategoriesDesktopView from '@/pages/Categories/components/CategoriesDesktopView';
import CategoriesMobileView from '@/pages/Categories/components/CategoriesMobileView';
import CategoriesSkeleton from '@/pages/Categories/components/CategoriesSkeleton';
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

  const View = isSmallScreen ? CategoriesMobileView : CategoriesDesktopView;

  return (
    <View
      expenseCategories={expenseCategories}
      incomeCategories={incomeCategories}
      selectCategory={selectCategory}
      openCreateDialog={openCreateDialog}
    />
  );
};

export default CategoriesPageContent;
