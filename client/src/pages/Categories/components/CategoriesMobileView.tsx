import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Typography } from '@mui/material';
import { ToggleGroup } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CreatableCategoryType } from '@/types/Category';

interface CategoriesMobileViewProps {
  // Unknown while the categories load.
  counts?: Record<CreatableCategoryType, number>;
  countPlaceholder?: ReactNode;
  subCount?: number;
  renderGrid: (type: CreatableCategoryType) => ReactNode;
}

const CategoriesMobileView = ({
  counts,
  countPlaceholder,
  subCount = 0,
  renderGrid,
}: CategoriesMobileViewProps) => {
  const { t } = useTranslation('categories');
  const [type, setType] = useState<CreatableCategoryType>('Expense');

  const describeCount = (counted: Record<CreatableCategoryType, number>) => {
    const mainCount = t(`count.${type}`, { count: counted[type] });

    return type === 'Expense' && subCount > 0
      ? `${mainCount} · ${t('countSubs', { count: subCount })}`
      : mainCount;
  };

  return (
    <Column spacing={2} inert={!counts}>
      <ToggleGroup
        value={type}
        onChange={setType}
        options={[
          { value: 'Expense', label: t('options.expense'), icon: TrendingDownIcon, color: 'error' },
          { value: 'Income', label: t('options.income'), icon: TrendingUpIcon, color: 'success' },
        ]}
      />
      <Column spacing={1.25}>
        <Typography variant="body2" component="div" fontWeight={600} color="text.secondary">
          {counts ? describeCount(counts) : countPlaceholder}
        </Typography>
        {renderGrid(type)}
      </Column>
      {counts?.[type] !== 0 && (
        <Typography variant="caption" color="text.secondary" textAlign="center">
          {t('tapToEdit')}
        </Typography>
      )}
    </Column>
  );
};

export default CategoriesMobileView;
