import CategoryIcon from '@mui/icons-material/Category';
import DeleteIcon from '@mui/icons-material/Delete';
import { Box, Card, CardContent, Grid, IconButton, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ElementType } from 'react';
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

  const IconComponent: ElementType =
    (category.icon && categoryIconMap[category.icon]) || CategoryIcon;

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

  const deleteCategory = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    deleteExistingCategory.mutate();
  };

  return (
    <Grid
      size={{ xs: 12, sm: 6, md: 12, lg: 6 }}
      sx={{ display: 'flex', justifyContent: 'center' }}
    >
      <Card
        onClick={() => selectCategory(category)}
        sx={{
          width: '280px',
          minWidth: '200px',
          height: '80px',
          borderRadius: '12px',
          paddingX: 2,
          paddingY: 1,
          border: '1px solid',
          borderColor: 'divider',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            borderColor: 'primary.main',
          },
        }}
      >
        <CardContent sx={{ height: '100%', padding: '8px !important' }}>
          <Column height={'100%'} spacing={2} justifyContent={'center'}>
            <Row alignItems="center" justifyContent="space-between">
              <Row alignItems="center" spacing={2} sx={{ minWidth: 0, overflow: 'hidden' }}>
                <Box
                  sx={{
                    backgroundColor: `${category.color}20`,
                    borderRadius: '12px',
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconComponent sx={{ color: category.color, fontSize: 20 }} />
                </Box>
                <Typography
                  fontWeight={500}
                  sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {getCategoryName(category)}
                </Typography>
              </Row>
              <IconButton onClick={deleteCategory} size="medium" color="error">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Row>
          </Column>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default CategoryCard;
