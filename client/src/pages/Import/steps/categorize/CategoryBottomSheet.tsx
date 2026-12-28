import { alpha, List, ListItemButton, ListItemText, Typography } from '@mui/material';
import { AppDialog } from '@oreydelman/myui/dialogs';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import { CategoryDto } from '@/types/Category';
import { keepSubsTogether } from '@/utils/entities/categoryTree';

interface CategoryBottomSheetProps {
  open: boolean;
  categories: CategoryDto[];
  onSelect: (categoryId: string) => void;
  onClose: () => void;
}

const CategoryBottomSheet = ({
  open,
  categories,
  onSelect,
  onClose,
}: CategoryBottomSheetProps) => {
  const { t } = useTranslation('transactions');
  const getCategoryPath = useCategoryPath();

  return (
    <AppDialog
      isOpen={open}
      closeDialog={onClose}
      title={t('fields.category')}
      sheetSx={{ maxHeight: '70vh' }}
    >
      <Typography variant="subtitle2" fontWeight={600} pb={1}>
        {t('fields.category')}
      </Typography>
      <List disablePadding sx={{ mx: -2 }}>
        {keepSubsTogether(categories).map(cat => (
          <ListItemButton
            key={cat._id}
            onClick={() => {
              onSelect(cat._id);
              onClose();
            }}
            sx={{
              px: 2,
              py: 1.25,
              '&:hover': { bgcolor: alpha(cat.color, 0.06) },
            }}
          >
            <Row spacing={1.5} alignItems="center">
              <CategoryIconFrame color={cat.color} icon={cat.icon} />
              <ListItemText primary={getCategoryPath(cat)} primaryTypographyProps={{ variant: 'body2' }} />
            </Row>
          </ListItemButton>
        ))}
      </List>
    </AppDialog>
  );
};

export default CategoryBottomSheet;
