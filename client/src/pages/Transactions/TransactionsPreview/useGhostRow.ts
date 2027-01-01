import { ElementType } from 'react';
import { useTranslation } from 'react-i18next';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategories } from '@/hooks/entities/useCategories';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
import { getAmountToSetAside } from '@/pages/Transactions/TransactionsPreview/getAmountToSetAside';
import type { GhostContributionDto } from '@/types/Goal';

const FALLBACK_ICON = 'TrackChanges';
const FALLBACK_COLOR = '#9ca3af';

const getIconName = (icon: string | null) =>
  icon && categoryIconMap[icon] ? icon : FALLBACK_ICON;

export const useGhostRow = (ghost: GhostContributionDto) => {
  const { t } = useTranslation('goals');
  const { categories } = useCategories();
  const iconName = getIconName(ghost.goalIcon);
  const Icon: ElementType = categoryIconMap[iconName];

  const note =
    ghost.actualAmount > 0
      ? t('ghosts.partlySetAside', {
          saved: formatGoalAmount(ghost.actualAmount),
          planned: formatGoalAmount(ghost.plannedAmount),
        })
      : t('ghosts.setAsideByMonthEnd');

  return {
    Icon,
    iconName,
    color: categories.find(({ _id }) => _id === ghost.categoryId)?.color ?? FALLBACK_COLOR,
    note,
    amount: getAmountToSetAside(ghost),
  };
};
