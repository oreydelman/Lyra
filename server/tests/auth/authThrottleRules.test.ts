import { describe, expect, it } from 'vitest';

import { THROTTLE_RULES, waitSecondsFor } from '../../src/services/authThrottleService';

describe('throttle waits', () => {
  const rule = THROTTLE_RULES.login[0];

  it('lets the free tries through', () => {
    for (let count = 0; count <= rule.free; count += 1) {
      expect(waitSecondsFor(rule, count)).toBe(0);
    }
  });

  it('doubles the wait after each extra try', () => {
    expect(waitSecondsFor(rule, rule.free + 1)).toBe(30);
    expect(waitSecondsFor(rule, rule.free + 2)).toBe(60);
    expect(waitSecondsFor(rule, rule.free + 3)).toBe(120);
  });

  it('never waits longer than 15 minutes, for any action', () => {
    for (const rules of Object.values(THROTTLE_RULES)) {
      for (const r of rules) {
        expect(waitSecondsFor(r, 10_000)).toBeLessThanOrEqual(15 * 60);
      }
    }
  });
});
