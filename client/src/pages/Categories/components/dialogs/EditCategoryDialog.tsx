import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateCategoryDTO, UpdateCategorySchema } from '@lyra/shared';
import { type BaseDialogProps, FormDialog } from '@oreydelman/myui/dialogs';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useApiMutation } from '@/hooks/useApiMutation';
import CategoryForm from '@/pages/Categories/components/CategoryForm';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';
import { isUmbrella } from '@/utils/entities/categoryTree';

interface EditCategoryDialogProps extends BaseDialogProps {
  category: CategoryDto;
}

const EditCategoryDialog = ({ isOpen, closeDialog, category }: EditCategoryDialogProps) => {
  const { t } = useTranslation('categories');
  const { alertSuccess } = useSnackbar();
  const alertCategoryError = useCategoryErrorAlert();
  const getCategoryName = useCategoryName();
  const { categories } = useCategories();
  // Only expenses have sub-categories, so neither side of the pair can change its type.
  const isTypeLocked = !!category.parentId || isUmbrella(categories, category._id);

  const methods = useForm<UpdateCategoryDTO>({
    resolver: zodResolver(UpdateCategorySchema),
    defaultValues: {
      name: getCategoryName(category),
      type: category.type,
      color: category.color,
      icon: category.icon,
    },
    mode: 'all',
  });

  const updateCategory = useApiMutation<CategoryDto, UpdateCategoryDTO>({
    method: 'put',
    url: `${API_ROUTES.CATEGORIES}/${category._id}`,
    queryKeysToInvalidate: [queryKeys.categories()],
  });

  const update = async (data: UpdateCategoryDTO) => {
    try {
      await updateCategory.mutateAsync(data);
      alertSuccess(t('messages.updateSuccess'));
    } catch (err) {
      alertCategoryError(err, 'messages.updateError');
    }
  };

  return (
    <FormProvider {...methods}>
      <FormDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={t('actions.edit')}
        onSubmit={update}
        isUpdateForm
      >
        <CategoryForm hideTypeToggle={isTypeLocked} />
      </FormDialog>
    </FormProvider>
  );
};

export default EditCategoryDialog;
