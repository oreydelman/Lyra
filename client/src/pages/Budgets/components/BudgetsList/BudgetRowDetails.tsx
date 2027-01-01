import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import BudgetExpenseRow from '@/pages/Budgets/components/BudgetsList/BudgetExpenseRow';
import BudgetLimit from '@/pages/Budgets/components/BudgetsList/BudgetLimit';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import EditLimitForm from '@/pages/Budgets/components/BudgetsList/EditLimitForm';
import { BudgetRowLevel, getDetailsStyle } from '@/pages/Budgets/components/BudgetsList/styles';
import { BudgetDto } from '@/types/Budget';
import { computePreviousMonth } from '@/utils/entities/budget';
import { getMonthName } from '@/utils/monthNames';

interface BudgetRowDetailsProps {
  name: string;
  budget: BudgetDto;
  level: BudgetRowLevel;
}

const BudgetRowDetails = ({ name, budget, level }: BudgetRowDetailsProps) => {
  const { t, i18n } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();
  const { transactions, previousSpentMap, removeBudget } = useBudgetsList();
  const [isEditing, setIsEditing] = useState(false);

  const ownTransactions = transactions.filter(
    ({ category }) => category?._id === budget.categoryId
  );
  const previousSpent = previousSpentMap.get(budget.categoryId) ?? 0;
  const previousMonth = computePreviousMonth(budget.year, budget.month).month;
  const limitLabel = t('limitFor', { month: getMonthName(budget.month, i18n.language) });

  return (
    <Column spacing={1} sx={getDetailsStyle(level)}>
      <Row alignItems="center" minHeight={48}>
        {isEditing ? (
          <EditLimitForm budget={budget} label={limitLabel} closeForm={() => setIsEditing(false)} />
        ) : (
          <BudgetLimit
            label={limitLabel}
            limit={budget.limit}
            startEditing={() => setIsEditing(true)}
            removeBudget={() => removeBudget(budget, name)}
          />
        )}
      </Row>
      <Column>
        {ownTransactions.map(transaction => (
          <BudgetExpenseRow key={transaction._id} transaction={transaction} />
        ))}
      </Column>
      {previousSpent > 0 && (
        <Typography variant="body2" color="text.secondary">
          {t('previousSpent', {
            month: getMonthName(previousMonth, i18n.language),
            amount: formatAmount(previousSpent),
          })}
        </Typography>
      )}
    </Column>
  );
};

export default BudgetRowDetails;
