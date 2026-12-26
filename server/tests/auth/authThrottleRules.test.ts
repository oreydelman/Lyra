import { describe, expect, it } from 'vitest';

import { THROTTLE_RULES, waitSecondsFor } from '../../src/services/authThrottleService';

describe('throttle waits', () => {
  const rule = THROTTLE_RULES.login[0];

  it('lets the free tries through', () => {
    for (let count = 0; count <= rule.free; count += 1) {
      expect(waitSecondsFor(rule, count)).toBe(0);
    }
  });

  it('makes each extra try wait longer than the one before', () => {
    const waits = [1, 2, 3, 4].map(extra => waitSecondsFor(rule, rule.free + extra));

    expect(waits[0]).toBeGreaterThan(0);
    waits.slice(1).forEach((wait, index) => expect(wait).toBeGreaterThan(waits[index]));
  });

  it('never waits longer than 15 minutes, for any action', () => {
    for (const rules of Object.values(THROTTLE_RULES)) {
      for (const r of rules) {
        expect(waitSecondsFor(r, 10_000)).toBeLessThanOrEqual(15 * 60);
      }
    }
  });
});
