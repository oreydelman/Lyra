import type { GoalStatusValue } from '@lyra/shared';
import { QueryClient, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse, useFetch } from '@/hooks/common/useFetch';
import type {
  GhostContributionDto,
  GoalDto,
  GoalListItemDto,
  GoalProjectionDto,
} from '@/types/Goal';

export const useGoals = (filter?: { status?: GoalStatusValue }) => {
  const params = new URLSearchParams();

  if (filter?.status) {
    params.append('status', filter.status);
  }

  const url = params.toString() ? `${API_ROUTES.GOALS}?${params.toString()}` : API_ROUTES.GOALS;

  const query = useFetch<GoalListItemDto[]>({
    url,
    queryKey: queryKeys.goals(filter),
  });

  return {
    ...query,
    goals: query.data ?? [],
  };
};

const findListedGoal = (queryClient: QueryClient, id: string | undefined) =>
  queryClient
    .getQueriesData<ApiResponse<unknown>>({ queryKey: queryKeys.allGoals() })
    .flatMap(([, cached]) => (Array.isArray(cached?.data) ? (cached.data as GoalDto[]) : []))
    .find(goal => goal._id === id);

export const useGoal = (id: string | undefined) => {
  const queryClient = useQueryClient();
  const query = useFetch<GoalDto>({
    url: id ? API_ROUTES.GOAL_BY_ID(id) : '',
    queryKey: queryKeys.goal(id ?? ''),
    enabled: Boolean(id),
    placeholderData: () => {
      const goal = findListedGoal(queryClient, id);

      return goal && { success: true, data: goal };
    },
  });

  return { ...query, goal: query.data };
};

export const useGoalProjection = (id: string | undefined) => {
  const query = useFetch<GoalProjectionDto>({
    url: id ? API_ROUTES.GOAL_PROJECTION(id) : '',
    queryKey: queryKeys.goalProjection(id ?? ''),
    enabled: Boolean(id),
  });

  return { ...query, projection: query.data };
};

export const useGhosts = (yearMonth: string | undefined) => {
  const query = useFetch<GhostContributionDto[]>({
    url: yearMonth ? API_ROUTES.GOAL_GHOSTS(yearMonth) : '',
    queryKey: queryKeys.goalGhosts(yearMonth ?? ''),
    enabled: Boolean(yearMonth),
  });

  return { ...query, ghosts: query.data ?? [] };
};
