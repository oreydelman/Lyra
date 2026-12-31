import { ElementType } from 'react';
import { useTranslation } from 'react-i18next';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategories } from '@/hooks/entities/useCategories';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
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

  const whatIsLeft =
    ghost.actualAmount > 0
      ? t('ghosts.shortBy', { amount: formatGoalAmount(ghost.remainingAmount) })
      : t('ghosts.dueEndOfMonth');

  return {
    Icon,
    iconName,
    color: categories.find(({ _id }) => _id === ghost.categoryId)?.color ?? FALLBACK_COLOR,
    note: `${t('ghosts.plannedLabel')} · ${whatIsLeft}`,
    // Goals are shown in whole shekels everywhere.
    amount: Math.round(ghost.plannedAmount),
  };
};
