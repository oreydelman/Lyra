import { Card, CardContent } from '@mui/material';
import { useTranslation } from 'react-i18next';

import UmbrellaBudgetRow from '@/components/features/budgets/UmbrellaBudgetRow';
import EditableSubBudgetRow from '@/pages/Budgets/components/BudgetsList/EditableSubBudgetRow';
import { BudgetDto } from '@/types/Budget';
import { CategoryDto } from '@/types/Category';
import { UmbrellaBudgetItem } from '@/utils/entities/budget';

interface UmbrellaBudgetCardProps {
  umbrella: UmbrellaBudgetItem;
  categories: CategoryDto[];
  budgets: BudgetDto[];
  onSetBudget: (category: CategoryDto, budget: BudgetDto) => void;
  onCreateBudget: (categoryId: string) => void;
}

const UmbrellaBudgetCard = ({
  umbrella,
  categories,
  budgets,
  onSetBudget,
  onCreateBudget,
}: UmbrellaBudgetCardProps) => {
  const { t } = useTranslation('budgets');

  const editBudgetOf = (categoryId: string) => {
    const category = categories.find(({ _id }) => _id === categoryId);
    const budget = budgets.find(candidate => candidate.categoryId === categoryId);

    if (category && budget) {
      onSetBudget(category, budget);
    }
  };

  return (
    <Card sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
        <UmbrellaBudgetRow
          umbrella={umbrella}
          note={umbrella.limit !== null && t('sumOfSubs')}
          isOpenAtFirst
        >
          {umbrella.subs.map(sub => (
            <EditableSubBudgetRow
              key={sub.id}
              sub={sub}
              budget={budgets.find(({ categoryId }) => categoryId === sub.id)}
              onEdit={() => editBudgetOf(sub.id)}
              onCreate={() => onCreateBudget(sub.id)}
            />
          ))}
        </UmbrellaBudgetRow>
      </CardContent>
    </Card>
  );
};

export default UmbrellaBudgetCard;
