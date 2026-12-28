import { CategoryDialog } from '@/pages/Categories/categoryDialog';
import AddSubCategoriesDialog from '@/pages/Categories/components/dialogs/AddSubCategoriesDialog';
import CreateCategoryDialog from '@/pages/Categories/components/dialogs/CreateCategoryDialog';
import DeleteRegularCategoryDialog from '@/pages/Categories/components/dialogs/DeleteRegularCategoryDialog';
import DeleteSubCategoryDialog from '@/pages/Categories/components/dialogs/DeleteSubCategoryDialog';
import DeleteUmbrellaDialog from '@/pages/Categories/components/dialogs/DeleteUmbrellaDialog';
import EditCategoryDialog from '@/pages/Categories/components/dialogs/EditCategoryDialog';
import MoveUnderDialog from '@/pages/Categories/components/dialogs/MoveUnderDialog';

interface CategoriesDialogManagerProps {
  dialog?: CategoryDialog;
  closeDialog: () => void;
}

const CategoriesDialogManager = ({ dialog, closeDialog }: CategoriesDialogManagerProps) => {
  switch (dialog?.kind) {
    case 'create':
      return <CreateCategoryDialog isOpen closeDialog={closeDialog} categoryType={dialog.type} />;
    case 'edit':
      return <EditCategoryDialog isOpen closeDialog={closeDialog} category={dialog.category} />;
    case 'addSubs':
      return <AddSubCategoriesDialog closeDialog={closeDialog} category={dialog.category} />;
    case 'moveUnder':
      return <MoveUnderDialog {...dialog} closeDialog={closeDialog} />;
    case 'deleteRegular':
      return <DeleteRegularCategoryDialog closeDialog={closeDialog} category={dialog.category} />;
    case 'deleteSub':
      return <DeleteSubCategoryDialog closeDialog={closeDialog} category={dialog.category} />;
    case 'deleteUmbrella':
      return <DeleteUmbrellaDialog closeDialog={closeDialog} category={dialog.category} />;
    default:
      return null;
  }
};

export default CategoriesDialogManager;
