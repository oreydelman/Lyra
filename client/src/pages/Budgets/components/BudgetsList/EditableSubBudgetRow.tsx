import { Button } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import BudgetAmounts from '@/components/features/budgets/BudgetAmounts';
import BudgetBar from '@/components/features/budgets/BudgetBar';
import { BUDGET_ROW } from '@/components/features/budgets/styles';
import SubBudgetRow from '@/components/features/budgets/SubBudgetRow';
import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { useDeleteBudget } from '@/hooks/entities/useBudgetMutations';
import BudgetCardActions from '@/pages/Budgets/components/BudgetsList/BudgetCardActions';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { BudgetDto } from '@/types/Budget';
import { UmbrellaSubItem } from '@/utils/entities/budget';

interface EditableSubBudgetRowProps {
  sub: UmbrellaSubItem;
  budget?: BudgetDto;
  onEdit: () => void;
  onCreate: () => void;
}

const EditableSubBudgetRow = ({ sub, budget, onEdit, onCreate }: EditableSubBudgetRowProps) => {
  const { t } = useTranslation('budgets');
  const { alertSuccess, alertError } = useSnackbar();
  const { mutate: deleteBudget } = useDeleteBudget();

  const removeBudget = ({ _id, year }: BudgetDto) =>
    deleteBudget(
      { budgetId: _id, year },
      {
        onSuccess: () => alertSuccess(t('messages.budgetDeleted')),
        onError: () => alertError(t('messages.budgetDeleteFailed')),
      }
    );

  // The umbrella's own part never gets a budget, and one left from an earlier month stays as it was.
  if (sub.isGeneral) {
    return <SubBudgetRow sub={sub} />;
  }

  return (
    <Column spacing={0.5}>
      <ListRowLayout
        {...BUDGET_ROW}
        alignItems="center"
        icon={<CategoryIconFrame color={sub.color} icon={sub.icon} size="small" />}
        title={sub.name}
        subtitle={<BudgetAmounts spent={sub.spent} limit={sub.limit} />}
        endAction={
          budget ? (
            <BudgetCardActions onEdit={onEdit} onDelete={() => removeBudget(budget)} />
          ) : (
            <Button variant="text" size="small" onClick={onCreate}>
              {t('setBudget')}
            </Button>
          )
        }
      />
      {sub.limit !== null && <BudgetBar percent={(sub.spent / sub.limit) * 100} label={sub.name} />}
    </Column>
  );
};

export default EditableSubBudgetRow;
