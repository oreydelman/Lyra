import { ButtonBase, Typography } from '@mui/material';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import BudgetRing from '@/pages/Budgets/components/BudgetRings/BudgetRing';
import CategoryGlyph from '@/pages/Budgets/components/BudgetRings/CategoryGlyph';
import { RingItem } from '@/pages/Budgets/components/BudgetRings/ringItems';
import { getTileStyle, TILE_RING } from '@/pages/Budgets/components/BudgetRings/styles';
import { getLeftColor } from '@/pages/Budgets/components/BudgetsList/styles';
import { useUsageText } from '@/pages/Budgets/components/BudgetsList/useUsageText';
import { describeBudgetUsage } from '@/utils/entities/budgetUsage';

interface RingTileProps {
  item: RingItem;
  isSelected: boolean;
  select: () => void;
}

const RingTile = ({ item, isSelected, select }: RingTileProps) => {
  const formatAmount = useCurrencyFormatter();
  const describeLeft = useUsageText();
  const usage = item.limit === null ? null : describeBudgetUsage(item.spent, item.limit);

  return (
    <ButtonBase aria-pressed={isSelected} onClick={select} sx={getTileStyle(isSelected)}>
      <BudgetRing usage={usage} {...TILE_RING}>
        <CategoryGlyph icon={item.icon} color={item.color} />
      </BudgetRing>
      <Typography component="span" variant="body2" fontWeight={500} sx={{ mt: 0.75 }}>
        {item.name}
      </Typography>
      <Typography
        component="span"
        variant="caption"
        sx={{ color: usage ? getLeftColor(usage.status) : 'text.secondary' }}
      >
        {usage ? describeLeft(usage) : formatAmount(item.spent)}
      </Typography>
    </ButtonBase>
  );
};

export default RingTile;
