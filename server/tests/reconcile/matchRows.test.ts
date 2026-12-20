import { describe, expect, it } from 'vitest';

import { matchRows } from '../../src/services/reconcile/matchRows';

const candidate = (id: string, date: string, cents: number, chargeDate = date) => ({
  id,
  date,
  chargeDate,
  cents,
});

describe('matchRows', () => {
  it('matches the same amount up to two days apart', () => {
    const { matchedIndices } = matchRows(
      [
        { date: '2026-12-01', cents: 1000 },
        { date: '2026-12-01', cents: 2000 },
      ],
      [candidate('a', '2026-12-03', 1000), candidate('b', '2026-12-04', 2000)]
    );

    expect([...matchedIndices]).toEqual([0]);
  });

  it('lets one Lyra row explain only one of two identical purchases', () => {
    const { matchedIndices } = matchRows(
      [
        { date: '2026-12-01', cents: 1000 },
        { date: '2026-12-01', cents: 1000 },
      ],
      [candidate('a', '2026-12-01', 1000)]
    );

    expect(matchedIndices.size).toBe(1);
  });

  it('gives each Lyra row to its closest file row first', () => {
    const { matchedIndices } = matchRows(
      [
        { date: '2026-12-01', cents: 1000 },
        { date: '2026-12-03', cents: 1000 },
      ],
      [candidate('a', '2026-12-03', 1000)]
    );

    expect([...matchedIndices]).toEqual([1]);
  });

  it('matches an installment by its charge date', () => {
    const { matchedIndices } = matchRows(
      [{ date: '2026-07-10', cents: 500, chargeDate: '2026-12-10' }],
      [candidate('a', '2026-12-01', 500, '2026-12-10')]
    );

    expect(matchedIndices.size).toBe(1);
  });
});
