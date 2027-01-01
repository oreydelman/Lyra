import CheckIcon from '@mui/icons-material/Check';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import InsightLine from '@/pages/Budgets/components/BudgetInsights/InsightLine';
import { BudgetInsight } from '@/utils/entities/budgetInsights';

interface BudgetInsightsProps {
  insights: BudgetInsight[];
  daysLeft: number;
  hasSpending: boolean;
  reveal: (insight: BudgetInsight) => void;
}

const BudgetInsights = ({ insights, daysLeft, hasSpending, reveal }: BudgetInsightsProps) => {
  const { t } = useTranslation('budgets');

  if (insights.length > 0) {
    return (
      <Row component="section" aria-label={t('insights.title')} flexWrap="wrap" gap={1}>
        {insights.map(insight => (
          <InsightLine
            key={insight.categoryId}
            insight={insight}
            daysLeft={daysLeft}
            reveal={() => reveal(insight)}
          />
        ))}
      </Row>
    );
  }

  if (!hasSpending) {
    return null;
  }

  return (
    <Row alignItems="center" spacing={1} minHeight={40} color="text.secondary">
      <CheckIcon fontSize="small" />
      <Typography variant="body2">{t('insights.calm')}</Typography>
    </Row>
  );
};

export default BudgetInsights;
