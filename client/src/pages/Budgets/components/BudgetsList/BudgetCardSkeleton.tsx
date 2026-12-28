import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { IconButton, Skeleton } from '@mui/material';

import BudgetChangeBadge from '@/components/features/budgets/BudgetChangeBadge';
import BudgetProgressRowSkeleton from '@/components/features/budgets/BudgetProgressRowSkeleton';
import BudgetCardActions from '@/pages/Budgets/components/BudgetsList/BudgetCardActions';
import BudgetCardLayout from '@/pages/Budgets/components/BudgetsList/BudgetCardLayout';

const BudgetCardSkeleton = () => (
  <BudgetCardLayout
    progress={
      <BudgetProgressRowSkeleton
        badge={
          <Skeleton variant="rounded" sx={{ borderRadius: 999 }}>
            <BudgetChangeBadge usageChange={10} />
          </Skeleton>
        }
        actions={<BudgetCardActions />}
      />
    }
    transactionCount={<Skeleton width={48} />}
    expandButton={
      <IconButton size="small" disabled>
        <ExpandMoreIcon fontSize="small" />
      </IconButton>
    }
  />
);

export default BudgetCardSkeleton;
