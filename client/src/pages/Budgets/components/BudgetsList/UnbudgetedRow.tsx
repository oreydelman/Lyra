import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FoldAway from '@/components/shared/ui/FoldAway';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import SetBudgetForm from '@/pages/Budgets/components/BudgetsList/SetBudgetForm';
import SpentRow from '@/pages/Budgets/components/BudgetsList/SpentRow';
import { BudgetRowLevel, getRowActionStyle } from '@/pages/Budgets/components/BudgetsList/styles';

interface UnbudgetedRowProps {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  spent: number;
  level?: BudgetRowLevel;
}

const UnbudgetedRow = ({ categoryId, level = 'top', ...look }: UnbudgetedRowProps) => {
  const { t } = useTranslation('budgets');
  const { openIds, toggle } = useBudgetsList();
  const isSetting = openIds.has(categoryId);

  return (
    <Column id={`budget-${categoryId}`}>
      <SpentRow
        {...look}
        level={level}
        action={
          !isSetting && (
            <Button
              startIcon={<AddIcon />}
              onClick={() => toggle(categoryId)}
              sx={getRowActionStyle()}
            >
              {t('setBudget')}
            </Button>
          )
        }
      />
      <FoldAway
        items={
          isSetting
            ? [
                {
                  key: 'form',
                  content: (
                    <SetBudgetForm
                      categoryId={categoryId}
                      level={level}
                      closeForm={() => toggle(categoryId)}
                    />
                  ),
                },
              ]
            : []
        }
      />
    </Column>
  );
};

export default UnbudgetedRow;
