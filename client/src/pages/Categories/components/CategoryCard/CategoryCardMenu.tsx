import { useTranslation } from 'react-i18next';

import { TileMenuProps } from '@/components/shared/management/TileMenuButton';
import ActionMenu, { ActionMenuItem } from '@/components/shared/ui/ActionMenu';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';
import { extractApiErrorCode } from '@/pages/Goals/components/dialogs/goalDialogShared';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

interface CategoryCardMenuProps extends TileMenuProps {
  category: CategoryDto;
}

const CategoryCardMenu = ({ category, anchorEl, open, handleMenuClose }: CategoryCardMenuProps) => {
  const { t } = useTranslation('categories');
  const { alertSuccess, alertError } = useSnackbar();

  const deleteCategory = useApiMutation<void, void>({
    method: 'delete',
    url: `${API_ROUTES.CATEGORIES}/${category._id}`,
    queryKeysToInvalidate: [queryKeys.categories()],
    options: {
      onSuccess: () => {
        alertSuccess(t('messages.deleteSuccess'));
      },
      onError: err => {
        const hasTransactions = extractApiErrorCode(err) === 'CATEGORY_HAS_TRANSACTIONS';

        alertError(t(hasTransactions ? 'messages.deleteHasTransactions' : 'messages.deleteError'));
        console.error('❌ Failed to delete category', err);
      },
    },
  });

  const menuItems: ActionMenuItem[] = [
    { label: t('actions.delete'), onClick: () => deleteCategory.mutate(), color: 'error' },
  ];

  return <ActionMenu anchorEl={anchorEl} open={open} onClose={handleMenuClose} items={menuItems} />;
};

export default CategoryCardMenu;
