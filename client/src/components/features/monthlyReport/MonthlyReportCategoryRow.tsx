import { LinearProgress, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import CurrencyText from '@/components/shared/ui/CurrencyText';
import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { CategorySummary } from '@/hooks/monthlyReport/useMonthlyReportPopup';
import {
  getBarFillPercent,
  getBudgetOverrun,
  getSpendingSharePercent,
} from '@/utils/entities/monthlyReport';

import { getCategoryBarStyle } from './styles';

interface MonthlyReportCategoryRowProps {
  category: CategorySummary;
  largestAmount: number;
  totalExpenses: number;
}

const MonthlyReportCategoryRow = ({
  category,
  largestAmount,
  totalExpenses,
}: MonthlyReportCategoryRowProps) => {
  const { t } = useTranslation('common');
  const formatAmount = useCurrencyFormatter();
  const overrun = getBudgetOverrun(category);

  return (
    <Row alignItems="center" spacing={1.5} py={{ xs: 0.5, md: 1 }}>
      <CategoryIconFrame icon={category.icon} color={category.color} />
      <Column flex={1} minWidth={0} spacing={0.75}>
        <Typography variant="body1" fontWeight={600} noWrap>
          {category.name}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={getBarFillPercent(category.amount, largestAmount)}
          aria-label={category.name}
          sx={getCategoryBarStyle(overrun !== null)}
        />
        {overrun && (
          <Typography variant="caption" color="error.main">
            {t('monthlyReport.overBudget', {
              over: formatAmount(overrun.overBy),
              budget: formatAmount(overrun.budget),
            })}
          </Typography>
        )}
      </Column>
      <Column alignItems="flex-end" spacing={0} flexShrink={0} maxWidth="40%">
        <CurrencyText
          value={-category.amount}
          variant="body1"
          fontWeight={700}
          sx={{ overflowWrap: 'anywhere' }}
        />
        <Typography variant="caption" color="text.secondary">
          {`${getSpendingSharePercent(category.amount, totalExpenses)}%`}
        </Typography>
      </Column>
    </Row>
  );
};

export default MonthlyReportCategoryRow;
