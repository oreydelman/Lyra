import type { WrapPeriod } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import { getPartOfYear, getPeriodTitle } from '@/components/features/yearWrap/format';

const toPeriod = (kind: WrapPeriod['kind'], from: string, to: string): WrapPeriod => ({
  kind,
  from,
  to,
  year: from.slice(0, 4) === to.slice(0, 4) ? Number(from.slice(0, 4)) : null,
});

const titleOf = (period: WrapPeriod, locale: string) =>
  getPeriodTitle(period, locale).replace(/[\u2009\u202f]/g, ' ');

describe('the period on a wrap', () => {
  it('names a year, and the months it covers when it is not whole', () => {
    const part = toPeriod('year', '2026-04-03', '2026-12-20');

    expect(titleOf(part, 'he')).toBe('2026');
    expect(getPartOfYear(part, 'he')).toEqual({ from: 'אפריל', to: 'דצמבר' });
    expect(getPartOfYear(toPeriod('year', '2026-01-02', '2026-12-20'), 'he')).toBeNull();
  });

  it('names a month', () => {
    expect(titleOf(toPeriod('month', '2026-03-02', '2026-03-30'), 'he')).toBe('מרץ 2026');
    expect(titleOf(toPeriod('month', '2026-03-02', '2026-03-30'), 'en')).toBe('March 2026');
  });

  it('keeps number ranges reading from small to large in Hebrew', () => {
    expect(titleOf(toPeriod('week', '2026-06-01', '2026-06-07'), 'he')).toMatch(
      /\u20661\s?–\s?7\u2069/
    );
    expect(titleOf(toPeriod('year', '2025-06-01', '2026-05-07'), 'he')).toBe(
      '\u20662025–2026\u2069'
    );
  });
});
