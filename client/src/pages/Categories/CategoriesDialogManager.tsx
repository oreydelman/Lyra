import CreateCategoryDialog from '@/pages/Categories/components/dialogs/CreateCategoryDialog';
import EditCategoryDialog from '@/pages/Categories/components/dialogs/EditCategoryDialog';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

interface CategoriesDialogManagerProps {
  createType?: CreatableCategoryType;
  selectedCategory?: CategoryDto;
  onCloseCreate: () => void;
  onCloseEdit: () => void;
}

const CategoriesDialogManager = ({
  createType,
  selectedCategory,
  onCloseCreate,
  onCloseEdit,
}: CategoriesDialogManagerProps) => (
  <>
    {createType && (
      <CreateCategoryDialog isOpen closeDialog={onCloseCreate} categoryType={createType} />
    )}
    {selectedCategory && (
      <EditCategoryDialog
        isOpen={!!selectedCategory}
        closeDialog={onCloseEdit}
        category={selectedCategory}
      />
    )}
  </>
);

export default CategoriesDialogManager;
