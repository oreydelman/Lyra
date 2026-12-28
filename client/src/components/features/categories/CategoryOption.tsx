import CategoryIcon from '@mui/icons-material/Category';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ElementType } from 'react';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { CategoryDto } from '@/types/Category';

interface CategoryOptionProps {
  category: Pick<CategoryDto, 'icon' | 'color'>;
  name: string;
  isIndented?: boolean;
  isBold?: boolean;
  hint?: string;
}

const CategoryOption = ({
  category,
  name,
  isIndented = false,
  isBold = false,
  hint,
}: CategoryOptionProps) => {
  const IconComponent: ElementType =
    (category.icon && categoryIconMap[category.icon]) || CategoryIcon;

  return (
    <Row
      spacing={1}
      alignItems="center"
      sx={{
        flex: 1,
        minWidth: 0,
        overflow: 'hidden',
        paddingInlineStart: isIndented ? 3.5 : undefined,
      }}
    >
      <IconComponent sx={{ fontSize: '1.3rem', color: category.color, flexShrink: 0 }} />
      <Typography noWrap sx={{ flex: 1, fontWeight: isBold ? 600 : undefined }}>
        {name}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
          {hint}
        </Typography>
      )}
    </Row>
  );
};

export default CategoryOption;
