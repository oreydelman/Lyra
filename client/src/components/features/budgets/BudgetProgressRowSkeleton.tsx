import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import {
  BUDGET_BAR_STYLE,
  BUDGET_PERCENT_SIZE,
  BUDGET_ROW,
} from '@/components/features/budgets/styles';
import CategoryIconFrameSkeleton from '@/components/features/categories/CategoryIconFrameSkeleton';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';

interface BudgetProgressRowSkeletonProps {
  badge?: ReactNode;
  actions?: ReactNode;
}

const BudgetProgressRowSkeleton = ({ badge, actions }: BudgetProgressRowSkeletonProps) => (
  <Column spacing={0.5}>
    <ListRowSkeleton
      {...BUDGET_ROW}
      icon={<CategoryIconFrameSkeleton />}
      badge={badge}
      titleWidth={72}
      subtitleWidth={96}
    />
    <Row spacing={1} alignItems="center">
      <Skeleton variant="rectangular" sx={BUDGET_BAR_STYLE} />
      <Skeleton variant="rounded" sx={BUDGET_PERCENT_SIZE} />
      {actions}
    </Row>
  </Column>
);

export default BudgetProgressRowSkeleton;
