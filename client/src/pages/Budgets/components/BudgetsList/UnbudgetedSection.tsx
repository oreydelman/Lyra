import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import FoldAway from '@/components/shared/ui/FoldAway';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { getUnbudgetedListStyle } from '@/pages/Budgets/components/BudgetsList/styles';
import UmbrellaRow from '@/pages/Budgets/components/BudgetsList/UmbrellaRow';
import UnbudgetedRow from '@/pages/Budgets/components/BudgetsList/UnbudgetedRow';
import { UmbrellaBudgetItem, UnbudgetedCategory } from '@/utils/entities/budget';

interface UnbudgetedSectionProps {
  umbrellas: UmbrellaBudgetItem[];
  categories: UnbudgetedCategory[];
}

const UnbudgetedSection = ({ umbrellas, categories }: UnbudgetedSectionProps) => {
  const { t } = useTranslation('budgets');
  const getCategoryName = useCategoryName();
  const total = [...umbrellas, ...categories].reduce((sum, { spent }) => sum + spent, 0);

  const rows = [
    ...umbrellas.map(umbrella => ({
      key: umbrella.id,
      content: <UmbrellaRow umbrella={umbrella} />,
    })),
    ...categories.map(({ category, spent }) => ({
      key: category._id,
      content: (
        <UnbudgetedRow
          categoryId={category._id}
          name={getCategoryName(category)}
          icon={category.icon}
          color={category.color}
          spent={spent}
        />
      ),
    })),
  ];

  return (
    <Column component="section" spacing={1}>
      <Row justifyContent="space-between" alignItems="baseline" sx={{ px: { xs: 2, lg: 2.5 } }}>
        <Typography component="h2" variant="body1" fontWeight={600}>
          {t('unbudgeted')}
        </Typography>
        <CurrencyText variant="body2" color="text.secondary" value={total} />
      </Row>
      <Column sx={getUnbudgetedListStyle()}>
        <FoldAway items={rows} />
      </Column>
    </Column>
  );
};

export default UnbudgetedSection;
