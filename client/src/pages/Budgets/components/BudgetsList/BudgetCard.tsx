import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Collapse, IconButton } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import BudgetProgressRow from '@/components/features/budgets/BudgetProgressRow';
import TransactionPreviewList from '@/components/features/transactions/TransactionPreviewList';
import { useDeleteBudget } from '@/hooks/entities/useBudgetMutations';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import BudgetCardActions from '@/pages/Budgets/components/BudgetsList/BudgetCardActions';
import BudgetCardLayout from '@/pages/Budgets/components/BudgetsList/BudgetCardLayout';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { TransactionDto } from '@/types/Transaction';
import { computeBudgetUsagePercentChange } from '@/utils/entities/budget';

interface BudgetCategoryRowProps {
  category: CategoryDto;
  spent: number;
  budget: BudgetDto;
  prevBudget?: BudgetDto;
  prevSpent?: number;
  transactions: TransactionDto[];
  onEditBudget: () => void;
}

const BudgetCard = ({
  category,
  spent,
  budget,
  prevBudget,
  prevSpent,
  transactions,
  onEditBudget,
}: BudgetCategoryRowProps) => {
  const { t } = useTranslation('budgets');
  const { alertSuccess, alertError } = useSnackbar();
  const getCategoryName = useCategoryName();
  const [isExpanded, setIsExpanded] = useState(false);
  const deleteBudget = useDeleteBudget();

  const percentage = Math.min((spent / budget.limit) * 100, 100);
  const categoryTransactions = transactions.filter(tx => tx.category?._id === category._id);
  const usageChange = prevBudget
    ? computeBudgetUsagePercentChange(spent, budget.limit, prevSpent ?? 0, prevBudget.limit)
    : null;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteBudget.mutate(
      { budgetId: budget._id, year: budget.year },
      {
        onSuccess: () => alertSuccess(t('messages.budgetDeleted')),
        onError: () => alertError(t('messages.budgetDeleteFailed')),
      }
    );
  };

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(prev => !prev);
  };

  const editBudget = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEditBudget();
  };

  return (
    <BudgetCardLayout
      onClick={onEditBudget}
      onToggleExpand={handleToggleExpand}
      sx={{ '&:hover': { borderColor: category.color, boxShadow: 2 }, cursor: 'pointer' }}
      progress={
        <BudgetProgressRow
          budget={{
            id: category._id,
            name: getCategoryName(category),
            icon: category.icon,
            color: category.color,
            spent,
            limit: budget.limit,
            percent: percentage,
          }}
          usageChange={usageChange}
          actions={<BudgetCardActions onEdit={editBudget} onDelete={handleDelete} />}
        />
      }
      transactionCount={`${categoryTransactions.length} ${t('transactions.title')}`}
      expandButton={
        categoryTransactions.length > 0 && (
          <IconButton
            size="small"
            aria-label={t(isExpanded ? 'transactions.hide' : 'transactions.show', {
              name: getCategoryName(category),
            })}
          >
            {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
          </IconButton>
        )
      }
    >
      <Collapse in={isExpanded}>
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <TransactionPreviewList
            transactions={transactions}
            emptyMessageKey="transactions.noTransactions"
          />
        </Box>
      </Collapse>
    </BudgetCardLayout>
  );
};

export default BudgetCard;
