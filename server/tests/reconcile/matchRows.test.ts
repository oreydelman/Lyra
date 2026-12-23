import { describe, expect, it } from 'vitest';

import { MatchFile, MatchLyra, matchRows } from '../../src/services/reconcile/matchRows';

const file = (index: number, date: string, cents: number, name = 'shop'): MatchFile => ({
  index,
  date,
  cents,
  name,
  isInstallment: false,
});

const lyra = (
  id: string,
  date: string,
  cents: number,
  categoryId: string | null = 'c'
): MatchLyra => ({
  id,
  date,
  chargeDate: date,
  cents,
  name: 'shop',
  categoryId,
});

const kindsOf = (files: MatchFile[], rows: MatchLyra[]) =>
  matchRows(files, rows).links.map(link => [link.kind, link.fileIndices, link.lyraIds]);

describe('matchRows', () => {
  it('matches the same amount on the same day silently', () => {
    expect(kindsOf([file(0, '2026-12-01', 1000)], [lyra('a', '2026-12-01', 1000)])).toEqual([
      ['exact', [0], ['a']],
    ]);
  });

  it('links the same amount a few days apart when it is the only candidate', () => {
    expect(kindsOf([file(0, '2026-12-01', 1000)], [lyra('a', '2026-12-03', 1000)])).toEqual([
      ['dateShift', [0], ['a']],
    ]);
  });

  it('never pairs a charge with a credit', () => {
    const { links } = matchRows([file(0, '2026-12-01', 1000)], [lyra('a', '2026-12-01', -1000)]);

    expect(links).toEqual([]);
  });

  it('asks about a close amount on the same day', () => {
    expect(kindsOf([file(0, '2026-12-01', 10000)], [lyra('a', '2026-12-01', 9800)])).toEqual([
      ['closeAmount', [0], ['a']],
    ]);
  });

  it('offers a maybe for the same amount up to ten days apart', () => {
    expect(kindsOf([file(0, '2026-12-01', 1000)], [lyra('a', '2026-12-08', 1000)])).toEqual([
      ['maybe', [0], ['a']],
    ]);
  });

  it('combines two file lines that sum to one Lyra row on the same day', () => {
    expect(
      kindsOf(
        [file(0, '2026-12-01', 3000), file(1, '2026-12-01', 2000)],
        [lyra('a', '2026-12-01', 5000)]
      )
    ).toEqual([['combine', [0, 1], ['a']]]);
  });

  it('flags a wrong amount only when one row is alone on each side', () => {
    expect(kindsOf([file(0, '2026-12-01', 10000)], [lyra('a', '2026-12-02', 5000)])).toEqual([
      ['wrongAmount', [0], ['a']],
    ]);
  });

  it('leaves unmatched rows on both sides', () => {
    const result = matchRows([file(0, '2026-12-01', 1000)], [lyra('a', '2026-11-01', 7000)]);

    expect(result.unmatchedFiles).toEqual([0]);
    expect(result.unmatchedLyra).toEqual(['a']);
  });
});
