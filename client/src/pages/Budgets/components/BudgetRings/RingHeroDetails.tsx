import AddIcon from '@mui/icons-material/Add';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import FoldAway from '@/components/shared/ui/FoldAway';
import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { RingItem } from '@/pages/Budgets/components/BudgetRings/ringItems';
import BudgetRowDetails from '@/pages/Budgets/components/BudgetsList/BudgetRowDetails';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import SetBudgetForm from '@/pages/Budgets/components/BudgetsList/SetBudgetForm';
import {
  getExpandArrowStyle,
  getRowActionStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';

interface RingHeroDetailsProps {
  item: RingItem;
}

const RingHeroDetails = ({ item }: RingHeroDetailsProps) => {
  const { t } = useTranslation('budgets');
  const formatAmount = useCurrencyFormatter();
  const { budgets, openIds, toggle } = useBudgetsList();
  const { id, name, spent, limit, umbrella, isGeneral } = item;
  const budget = budgets.find(({ categoryId }) => categoryId === id);
  const isOpen = openIds.has(id);
  const spentOfLimit =
    limit !== null && t('spentOf', { spent: formatAmount(spent), limit: formatAmount(limit) });

  if (umbrella || isGeneral) {
    return (
      <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 1 }}>
        {spentOfLimit}
      </Typography>
    );
  }

  const details = budget ? (
    <BudgetRowDetails name={name} budget={budget} level="top" />
  ) : (
    <SetBudgetForm categoryId={id} level="top" closeForm={() => toggle(id)} />
  );

  return (
    <Column>
      {budget ? (
        <Button
          color="inherit"
          aria-expanded={isOpen}
          endIcon={<ExpandMoreIcon sx={{ ...getExpandArrowStyle(isOpen), display: 'block' }} />}
          onClick={() => toggle(id)}
          sx={{ ...getRowActionStyle(), alignSelf: 'center', color: 'text.secondary' }}
        >
          {spentOfLimit}
        </Button>
      ) : (
        !isOpen && (
          <Button
            startIcon={<AddIcon />}
            onClick={() => toggle(id)}
            sx={{ ...getRowActionStyle(), alignSelf: 'center' }}
          >
            {t('setBudget')}
          </Button>
        )
      )}
      <FoldAway items={isOpen ? [{ key: id, content: details }] : []} />
    </Column>
  );
};

export default RingHeroDetails;
