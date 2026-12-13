import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ClickableCard, IconFrame } from '@oreydelman/myui/ui';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useApiMutation } from '@/hooks/useApiMutation';
import { extractApiErrorCode } from '@/pages/Goals/components/dialogs/goalDialogShared';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { CategoryDto } from '@/types/Category';

interface CategoryCardProps {
  category: CategoryDto;
  selectCategory: (category: CategoryDto) => void;
}

const CategoryCard = ({ category, selectCategory }: CategoryCardProps) => {
  const { t } = useTranslation('categories');
  const { alertSuccess, alertError } = useSnackbar();
  const getCategoryName = useCategoryName();

  const deleteExistingCategory = useApiMutation<void, void>({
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

  const deleteCategory = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    deleteExistingCategory.mutate();
  };

  return (
    <ClickableCard
      accentColor={category.color}
      onClick={() => selectCategory(category)}
      sx={{ height: '100%' }}
    >
      <Column spacing={1.25} sx={{ minWidth: 0 }}>
        <Row alignItems="center" justifyContent="space-between">
          {/* categoryIconMap is typed as ElementType but only holds MUI icons. */}
          <IconFrame icon={(categoryIconMap[category.icon] ?? CategoryIcon) as SvgIconComponent} color={category.color} />
          <IconButton
            onClick={deleteCategory}
            color="error"
            aria-label={t('actions.delete')}
            sx={{ width: 44, height: 44 }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Row>
        <Typography fontWeight={500} noWrap>
          {getCategoryName(category)}
        </Typography>
      </Column>
    </ClickableCard>
  );
};

export default CategoryCard;
