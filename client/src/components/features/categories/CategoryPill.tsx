import { ButtonBase, Typography } from '@mui/material';
import { StackProps } from '@mui/material/Stack/Stack';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import CategoryIconFrame, {
  CategoryIconFrameSize,
} from '@/components/features/categories/CategoryIconFrame';
import { getCategoryPillStyle } from '@/components/features/categories/styles';

interface CategoryPillProps extends Omit<StackProps, 'children' | 'color' | 'dir'> {
  name: string;
  color?: string;
  icon?: string;
  size?: CategoryIconFrameSize;
  isSelected?: boolean;
  nameMaxWidth?: number;
  endAdornment?: ReactNode;
}

const CategoryPill = ({
  name,
  color,
  icon,
  size = 'medium',
  isSelected = false,
  nameMaxWidth,
  endAdornment,
  onClick,
  sx,
  ...rowProps
}: CategoryPillProps) => (
  <Row
    component={onClick ? ButtonBase : 'div'}
    onClick={onClick}
    alignItems="center"
    spacing={1}
    title={name}
    sx={[
      getCategoryPillStyle({ size, isSelected, isInteractive: !!onClick }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    {...rowProps}
  >
    <CategoryIconFrame color={color} icon={icon} size={size} />
    <Typography
      variant={size === 'small' ? 'body2' : 'body1'}
      fontWeight={600}
      noWrap
      sx={{ minWidth: 0, maxWidth: nameMaxWidth }}
    >
      {name}
    </Typography>
    {endAdornment}
  </Row>
);

export default CategoryPill;
