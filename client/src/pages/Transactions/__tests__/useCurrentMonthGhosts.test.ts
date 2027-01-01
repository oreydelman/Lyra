import { renderHook } from '@testing-library/react';
import dayjs from 'dayjs';
import { expect, it, vi } from 'vitest';

import { useCurrentMonthGhosts } from '@/pages/Transactions/useCurrentMonthGhosts';

const useGhosts = vi.hoisted(() => vi.fn());
vi.mock('@/hooks/entities/useGoals', () => ({ useGhosts }));

it('asks for planned goal payments only in the current month', () => {
  const today = dayjs();

  renderHook(() => useCurrentMonthGhosts(today));
  expect(useGhosts).toHaveBeenLastCalledWith(today.format('YYYY-MM'));

  [-1, 1, 12].forEach(months => {
    renderHook(() => useCurrentMonthGhosts(today.add(months, 'month')));
    expect(useGhosts).toHaveBeenLastCalledWith(undefined);
  });
});
