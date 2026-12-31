import { Chip, LinearProgress } from '@mui/material';
import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import GoalCardLayout from '@/pages/Goals/components/GoalsList/GoalCardLayout';
import {
  GOAL_BAR_SIZE,
  GOAL_IMPORTANCE_CHIP_STYLE,
} from '@/pages/Goals/components/GoalsList/styles';
import { getGoalColor } from '@/pages/Goals/utils/goalColor';
import { formatGoalAmount } from '@/pages/Goals/utils/goalFormatters';
import {
  monthsBetweenUtc,
  requiredMonthlyContribution,
  startOfTodayUtc,
} from '@/pages/Goals/utils/goalPreview';
import type { GoalListItemDto } from '@/types/Goal';
import { morphIntoPage } from '@/utils/morphIntoPage';

interface GoalCardProps {
  goal: GoalListItemDto;
}

const computeProgressPercent = (current: number, target: number): number => {
  if (target <= 0) {
    return 0;
  }

  return Math.min((current / target) * 100, 100);
};

const resolveStatusText = (
  goal: GoalListItemDto,
  monthsRemaining: number,
  monthlyRequired: number,
  t: TFunction
): string => {
  if (goal.currentValue >= goal.targetAmount) {
    return t('cards.achieved');
  }

  if (monthsRemaining === 0) {
    return t('cards.dueToday', {
      remaining: formatGoalAmount(goal.targetAmount - goal.currentValue),
    });
  }

  return t('cards.statusActive', {
    months: monthsRemaining,
    monthly: formatGoalAmount(monthlyRequired),
  });
};

const GoalCard = ({ goal }: GoalCardProps) => {
  const { t } = useTranslation('goals');
  const navigate = useNavigate();

  const percent = computeProgressPercent(goal.currentValue, goal.targetAmount);
  const monthsRemaining = monthsBetweenUtc(startOfTodayUtc(), new Date(goal.targetDate));
  const required = requiredMonthlyContribution(
    goal.currentValue,
    goal.targetAmount,
    monthsRemaining,
    goal.expectedAnnualReturn
  );
  const goalColor = getGoalColor(goal);
  const statusText = resolveStatusText(goal, monthsRemaining, required, t);

  const goToDetail = () =>
    morphIntoPage({ id: goal._id, changePage: () => navigate(`/goals/${goal._id}`) });

  return (
    <GoalCardLayout
      goalId={goal._id}
      hoverColor={goalColor}
      onClick={goToDetail}
      icon={<CategoryIconFrame icon={goal.icon ?? undefined} color={goalColor} />}
      name={goal.name}
      importance={
        <Chip
          size="small"
          label={t(`importance.${goal.importance}`)}
          sx={GOAL_IMPORTANCE_CHIP_STYLE}
        />
      }
      currentAmount={`${formatGoalAmount(goal.currentValue)} ₪`}
      targetAmount={`/ ${formatGoalAmount(goal.targetAmount)} ₪`}
      progressBar={
        <LinearProgress
          variant="determinate"
          value={percent}
          aria-label={goal.name}
          sx={{
            ...GOAL_BAR_SIZE,
            backgroundColor: 'action.hover',
            '& .MuiLinearProgress-bar': { backgroundColor: goalColor },
          }}
        />
      }
      percent={`${percent.toFixed(0)}%`}
      status={statusText}
      targetDate={t('cards.targetDate', { date: dayjs(goal.targetDate).format('DD/MM/YYYY') })}
    />
  );
};

export default GoalCard;
