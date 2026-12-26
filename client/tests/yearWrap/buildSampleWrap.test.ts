import { describe, expect, it } from 'vitest';

import { buildSampleWrap } from '@/components/features/yearWrap/sample/buildSampleWrap';
import en from '@/locales/en/yearWrap.json';
import he from '@/locales/he/yearWrap.json';

const kindsOf = (wrap: ReturnType<typeof buildSampleWrap>) => wrap.screens.map(({ kind }) => kind);

describe('the sample wrap', () => {
  // It is shown in public every year, so a year whose dates happen to hide a screen must fail here.
  it.each([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035])(
    'shows every screen in %i',
    year => {
      [he.sample, en.sample].forEach(names => {
        const wrap = buildSampleWrap('year', year, names);

        expect(kindsOf(wrap)).toEqual(['count', 'place', 'weekday', 'bigDay', 'months', 'repeats']);
        expect(wrap.screens[1]).toMatchObject({ choices: { length: 3 } });
        expect(wrap.screens[4]).toMatchObject({ calmest: { month: expect.any(String) } });
        expect(wrap.period).toMatchObject({ kind: 'year', year });
      });
    }
  );

  it('is a short wrap for one month', () => {
    const wrap = buildSampleWrap('month', 2026, he.sample);

    expect(wrap.period.kind).toBe('month');
    expect(kindsOf(wrap)).toEqual(expect.arrayContaining(['count', 'place']));
    expect(kindsOf(wrap)).not.toContain('months');
  });

  it('is the same on every visit', () => {
    expect(buildSampleWrap('year', 2026, he.sample)).toEqual(
      buildSampleWrap('year', 2026, he.sample)
    );
  });
});
