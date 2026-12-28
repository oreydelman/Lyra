import { Paper } from '@mui/material';
import { ReactNode } from 'react';

import { getBatchCardStyle } from '@/components/features/mcp/categoryChanges/styles';

interface CategoryBatchLayoutProps {
  header: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}

const CategoryBatchLayout = ({ header, action, children }: CategoryBatchLayoutProps) => (
  <Paper variant="outlined" sx={getBatchCardStyle()}>
    {header}
    {children}
    {action}
  </Paper>
);

export default CategoryBatchLayout;
