import type { GoalDto } from '@/types/Goal';

const FALLBACK_COLOR = '#9ca3af';

export const getGoalColor = (goal: GoalDto) => goal.color ?? goal.category?.color ?? FALLBACK_COLOR;
