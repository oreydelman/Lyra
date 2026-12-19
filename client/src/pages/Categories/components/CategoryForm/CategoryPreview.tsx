import { CreateCategoryDTO } from '@lyra/shared';
import { alpha, useTheme } from '@mui/material';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CategoryPill from '@/components/features/categories/CategoryPill';
import { categoryIcons } from '@/constants/CategoryIcons';
import CategoryStylePopover from '@/pages/Categories/components/CategoryForm/CategoryStylePopover';

const CategoryPreview = () => {
  const theme = useTheme();
  const { t } = useTranslation('categories');
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { control } = useFormContext<CreateCategoryDTO>();

  const name = useWatch({ control, name: 'name' });
  const icon = useWatch({ control, name: 'icon' });
  const color = useWatch({ control, name: 'color' });

  return (
    <>
      <CategoryPill
        name={name?.trim() || t('preview.newCategory')}
        color={color}
        icon={icon}
        onClick={event => setAnchorEl(event.currentTarget)}
        justifyContent="center"
        sx={{
          width: 200,
          alignSelf: 'center',
          boxShadow: `0 6px 18px ${alpha(theme.palette.common.black, 0.25)}`,
          '&:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.04),
            borderColor: alpha(theme.palette.primary.main, 0.4),
            transform: 'scale(1.02)',
          },
          '&:active': { transform: 'scale(0.99)' },
        }}
      />
      <CategoryStylePopover
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        icons={categoryIcons}
      />
    </>
  );
};

export default CategoryPreview;
