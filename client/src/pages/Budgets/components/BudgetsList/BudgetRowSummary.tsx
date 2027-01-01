import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import BudgetUsageBar from '@/pages/Budgets/components/BudgetsList/BudgetUsageBar';
import {
  BudgetRowLevel,
  getExpandArrowStyle,
  getLeftColor,
  getSummaryStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';
import { useUsageText } from '@/pages/Budgets/components/BudgetsList/useUsageText';
import { describeBudgetUsage } from '@/utils/entities/budgetUsage';

interface BudgetRowSummaryProps {
  name: string;
  icon: string;
  color: string;
  spent: number;
  limit: number;
  level?: BudgetRowLevel;
  note?: { text: string; isWarning: boolean };
  isOpen: boolean;
  toggle: () => void;
}

const BudgetRowSummary = ({
  name,
  icon,
  color,
  spent,
  limit,
  level = 'top',
  note,
  isOpen,
  toggle,
}: BudgetRowSummaryProps) => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();
  const describeLeft = useUsageText();
  const usage = describeBudgetUsage(spent, limit);

  return (
    <ButtonBase aria-expanded={isOpen} onClick={toggle} sx={getSummaryStyle(level)}>
      <Box component="span" sx={{ gridArea: 'icon' }}>
        <CategoryIconFrame icon={icon} color={color} size={level === 'sub' ? 'small' : 'medium'} />
      </Box>
      <Box component="span" sx={{ gridArea: 'name', minWidth: 0 }}>
        <Typography component="span" display="block" fontWeight={level === 'sub' ? 500 : 600}>
          {name}
        </Typography>
        {note && (
          <Typography
            component="span"
            display="block"
            variant="caption"
            color={note.isWarning ? 'error.main' : 'text.secondary'}
          >
            {note.text}
          </Typography>
        )}
      </Box>
      <BudgetUsageBar usage={usage} />
      <Typography
        component="span"
        variant="body2"
        color="text.secondary"
        sx={{ gridArea: 'amounts', display: { xs: 'none', lg: 'block' } }}
      >
        {t('spentOf', { spent: formatAmount(spent), limit: formatAmount(limit) })}
      </Typography>
      <Typography
        component="span"
        fontWeight={600}
        sx={{ gridArea: 'left', color: getLeftColor(usage.status) }}
      >
        {describeLeft(usage)}
      </Typography>
      <ExpandMoreIcon fontSize="small" sx={getExpandArrowStyle(isOpen)} />
    </ButtonBase>
  );
};

export default BudgetRowSummary;
