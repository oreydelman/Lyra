import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';

interface CategoryFilterRowProps {
  name: string;
  icon?: string;
  color?: string;
  // A quieter word after the name.
  hint?: string;
  isBold?: boolean;
  isIndented?: boolean;
}

const CategoryFilterRow = ({
  name,
  icon,
  color,
  hint,
  isBold = false,
  isIndented = false,
}: CategoryFilterRowProps) => (
  <Row
    spacing={1.5}
    alignItems="center"
    minWidth={0}
    sx={{ paddingInlineStart: isIndented ? 2.5 : undefined }}
  >
    <CategoryIconFrame color={color} icon={icon} size="small" />
    <Typography variant="body2" noWrap fontWeight={isBold ? 700 : undefined}>
      {name}
    </Typography>
    {hint && (
      <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
        {hint}
      </Typography>
    )}
  </Row>
);

export default CategoryFilterRow;
