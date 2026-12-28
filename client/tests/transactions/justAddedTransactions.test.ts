import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { isJustAdded, markJustAdded } from '@/utils/entities/justAddedTransactions';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('is just added for a moment, and an occurrence counts by its original', () => {
  markJustAdded('coffee');

  expect(isJustAdded({ _id: 'coffee' })).toBe(true);
  expect(isJustAdded({ _id: 'coffee-2', originalId: 'coffee' })).toBe(true);
  expect(isJustAdded({ _id: 'rent' })).toBe(false);

  vi.advanceTimersByTime(3001);
  expect(isJustAdded({ _id: 'coffee' })).toBe(false);
});
