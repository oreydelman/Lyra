import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SavingsIcon from '@mui/icons-material/Savings';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { ButtonBase, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { getInsightLineStyle } from '@/pages/Budgets/components/BudgetInsights/styles';
import { BudgetInsight } from '@/utils/entities/budgetInsights';

const ICONS = {
  over: { Icon: WarningAmberIcon, color: 'error.main' },
  fast: { Icon: AccessTimeIcon, color: 'warning.main' },
  unplanned: { Icon: SavingsIcon, color: 'text.secondary' },
} as const;

interface InsightLineProps {
  insight: BudgetInsight;
  daysLeft: number;
  reveal: () => void;
}

const InsightLine = ({ insight, daysLeft, reveal }: InsightLineProps) => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();
  const { kind, name, amount } = insight;
  const { Icon, color } = ICONS[kind];

  return (
    <ButtonBase onClick={reveal} sx={getInsightLineStyle()}>
      <Icon sx={{ fontSize: 18, color }} />
      <Typography component="span" variant="body2">
        {t(`insights.${kind}`, { name, amount: formatAmount(amount), count: daysLeft })}
      </Typography>
    </ButtonBase>
  );
};

export default InsightLine;
