import type { WrapEntry } from './types';

export interface Place {
  key: string;
  name: string;
  entries: WrapEntry[];
  total: number;
}

const DIRECTION_MARKS = /[\u200e\u200f\u202a-\u202e]/g;
const SEPARATORS = /["'״׳.,\-־_/\\|*#()]/g;

/** One spelling per shop: branch numbers, punctuation and letter case are ignored. */
export const toPlaceKey = (name: string): string => {
  const words = cleanName(name).toLowerCase().replace(SEPARATORS, ' ').split(/\s+/).filter(Boolean);
  const withoutNumbers = words.filter((word) => !/^\d+$/.test(word));

  return (withoutNumbers.length > 0 ? withoutNumbers : words).join(' ');
};

/** Most visited first. Purchases without a name belong to no place. */
export const groupByPlace = (entries: WrapEntry[]): Place[] => {
  const groups = new Map<string, WrapEntry[]>();

  entries.forEach((entry) => {
    const key = toPlaceKey(entry.name);

    if (key) {
      groups.set(key, [...(groups.get(key) ?? []), entry]);
    }
  });

  return [...groups]
    .map(([key, group]) => ({
      key,
      name: mostCommonSpelling(group),
      entries: group,
      total: group.reduce((sum, entry) => sum + entry.amount, 0),
    }))
    .sort(
      (a, b) => b.entries.length - a.entries.length || b.total - a.total || (a.key < b.key ? -1 : 1)
    );
};

const cleanName = (name: string): string =>
  name.replace(DIRECTION_MARKS, '').replace(/\s+/g, ' ').trim();

const mostCommonSpelling = (entries: WrapEntry[]): string => {
  const counts = new Map<string, number>();
  entries.forEach((entry) => {
    const name = cleanName(entry.name);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  });

  return [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0];
};
