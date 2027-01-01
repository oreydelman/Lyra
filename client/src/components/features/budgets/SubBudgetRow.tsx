import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import BudgetAmounts from '@/components/features/budgets/BudgetAmounts';
import BudgetBar from '@/components/features/budgets/BudgetBar';
import { useBudgetLeftText } from '@/components/features/budgets/useBudgetLeftText';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { UmbrellaSubItem } from '@/utils/entities/budget';

const SubBudgetRow = ({ sub }: { sub: UmbrellaSubItem }) => {
  const describeLeft = useBudgetLeftText();
  const left = sub.limit === null ? null : sub.limit - sub.spent;

  return (
    <Column spacing={0.5}>
      <ListRowLayout
        icon={<CategoryIconFrame color={sub.color} icon={sub.icon} size="small" />}
        title={sub.name}
        titleProps={{ variant: 'body1', fontWeight: 600, noWrap: false }}
        value={<BudgetAmounts spent={sub.spent} limit={sub.limit} />}
        valueProps={{
          variant: 'body2',
          fontWeight: 400,
          color: 'text.secondary',
          dir: 'ltr',
        }}
      />
      {sub.limit !== null && <BudgetBar percent={(sub.spent / sub.limit) * 100} label={sub.name} />}
      {left !== null && (
        <Typography variant="body2" color={left < 0 ? 'error.main' : 'text.secondary'}>
          {describeLeft(left)}
        </Typography>
      )}
    </Column>
  );
};

export default SubBudgetRow;
