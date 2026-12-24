import { ReconcilePairKind } from '@lyra/shared';

// The rules run strictest first and each removes its pairs, so a looser rule only ever sees
// what is left. Names never decide a match: they only break a tie between equal candidates.

export interface MatchFile {
  index: number;
  date: string;
  cents: number;
  name: string;
  // An installment line carries its statement day, so it is compared with Lyra's charge day.
  isInstallment: boolean;
}

export interface MatchLyra {
  id: string;
  date: string;
  chargeDate: string;
  cents: number;
  name: string;
  categoryId: string | null;
}

export interface MatchLink {
  kind: ReconcilePairKind | 'exact';
  fileIndices: number[];
  lyraIds: string[];
}

const NEAR_DAYS = 3;
const MAYBE_DAYS = 10;
const MIN_TOLERANCE_CENTS = 150;
const TOLERANCE_SHARE = 0.03;
const DAY_MS = 24 * 60 * 60 * 1000;

export const matchRows = (files: MatchFile[], lyra: MatchLyra[]) => {
  const state = {
    freeFiles: new Set(files.map(f => f.index)),
    freeLyra: new Set(lyra.map(l => l.id)),
  };
  const links: MatchLink[] = [];
  const link = (kind: MatchLink['kind'], fileIndices: number[], lyraIds: string[]) => {
    fileIndices.forEach(index => state.freeFiles.delete(index));
    lyraIds.forEach(id => state.freeLyra.delete(id));
    links.push({ kind, fileIndices, lyraIds });
  };
  const freeFiles = (includeInstallments = false) =>
    files
      .filter(f => state.freeFiles.has(f.index) && (includeInstallments || !f.isInstallment))
      .sort((a, b) => a.date.localeCompare(b.date) || a.index - b.index);
  const freeLyra = () => lyra.filter(l => state.freeLyra.has(l.id));

  for (const file of freeFiles(true)) {
    const best = pickBest(
      file,
      freeLyra().filter(l => isSameAmount(file, l) && daysApart(file, l) === 0)
    );

    if (best) {
      link('exact', [file.index], [best.id]);
    }
  }

  for (const file of freeFiles(true)) {
    const near = freeLyra().filter(l => isSameAmount(file, l) && daysApart(file, l) <= NEAR_DAYS);
    const [only] = near;
    const isClear =
      near.length === 1 &&
      freeFiles(true).filter(f => isSameAmount(f, only) && daysApart(f, only) <= NEAR_DAYS)
        .length === 1;

    if (isClear) {
      link('dateShift', [file.index], [only.id]);
    }
  }

  suggestOne(
    freeFiles,
    freeLyra,
    link,
    'closeAmount',
    (f, l) => daysApart(f, l) === 0 && isCloseAmount(f, l)
  );
  suggestOne(
    freeFiles,
    freeLyra,
    link,
    'nearby',
    (f, l) => daysApart(f, l) <= NEAR_DAYS && (isCloseAmount(f, l) || isSameAmount(f, l))
  );
  suggestOne(
    freeFiles,
    freeLyra,
    link,
    'maybe',
    (f, l) => isSameAmount(f, l) && daysApart(f, l) <= MAYBE_DAYS
  );
  suggestCombines(freeFiles, freeLyra, link);
  suggestWrongAmounts(freeFiles, freeLyra, link);

  return {
    links,
    unmatchedFiles: [...state.freeFiles],
    unmatchedLyra: [...state.freeLyra],
  };
};

type Link = (kind: MatchLink['kind'], fileIndices: number[], lyraIds: string[]) => void;
type FreeFiles = (includeInstallments?: boolean) => MatchFile[];
type FreeLyra = () => MatchLyra[];

const suggestOne = (
  freeFiles: FreeFiles,
  freeLyra: FreeLyra,
  link: Link,
  kind: ReconcilePairKind,
  fits: (file: MatchFile, row: MatchLyra) => boolean
) => {
  for (const file of freeFiles()) {
    const best = pickBest(
      file,
      freeLyra().filter(l => isSameSign(file, l) && fits(file, l))
    );

    if (best) {
      link(kind, [file.index], [best.id]);
    }
  }
};

// Two lines that are one purchase: only an exact sum on one day, and only when nothing else fits.
const suggestCombines = (freeFiles: FreeFiles, freeLyra: FreeLyra, link: Link) => {
  for (const row of freeLyra()) {
    const sameDay = freeFiles().filter(f => f.date === row.date && isSameSign(f, row));
    const fits = pairsOf(sameDay).filter(([a, b]) => a.cents + b.cents === row.cents);

    if (fits.length === 1) {
      link(
        'combine',
        fits[0].map(f => f.index),
        [row.id]
      );
    }
  }

  for (const file of freeFiles()) {
    const sameDay = freeLyra().filter(
      l => l.date === file.date && isSameSign(file, l) && l.categoryId !== null
    );
    const fits = pairsOf(sameDay).filter(
      ([a, b]) => a.categoryId === b.categoryId && a.cents + b.cents === file.cents
    );

    if (fits.length === 1) {
      link(
        'combine',
        [file.index],
        fits[0].map(l => l.id)
      );
    }
  }
};

// The same purchase typed with a wrong amount: only when it is alone on both sides.
const suggestWrongAmounts = (freeFiles: FreeFiles, freeLyra: FreeLyra, link: Link) => {
  for (const file of freeFiles()) {
    const near = freeLyra().filter(l => isSameSign(file, l) && daysApart(file, l) <= NEAR_DAYS);

    if (near.length !== 1) {
      continue;
    }

    const [row] = near;
    const filesNearRow = freeFiles().filter(
      f => isSameSign(f, row) && daysApart(f, row) <= NEAR_DAYS
    );

    if (filesNearRow.length === 1) {
      link('wrongAmount', [file.index], [row.id]);
    }
  }
};

const pickBest = (file: MatchFile, candidates: MatchLyra[]) =>
  [...candidates].sort(
    (a, b) =>
      Math.abs(a.cents - file.cents) - Math.abs(b.cents - file.cents) ||
      daysApart(file, a) - daysApart(file, b) ||
      nameOverlap(file.name, b.name) - nameOverlap(file.name, a.name)
  )[0];

const pairsOf = <T>(items: T[]): [T, T][] =>
  items.flatMap((a, i) => items.slice(i + 1).map((b): [T, T] => [a, b]));

const lyraDayFor = (file: MatchFile, row: MatchLyra) =>
  file.isInstallment ? row.chargeDate : row.date;

const daysApart = (file: MatchFile, row: MatchLyra) =>
  Math.round(Math.abs(Date.parse(file.date) - Date.parse(lyraDayFor(file, row))) / DAY_MS);

const isSameSign = (file: MatchFile, row: MatchLyra) => file.cents > 0 === row.cents > 0;

const isSameAmount = (file: MatchFile, row: MatchLyra) => file.cents === row.cents;

const toleranceFor = (cents: number) =>
  Math.max(MIN_TOLERANCE_CENTS, Math.round(Math.abs(cents) * TOLERANCE_SHARE));

const isCloseAmount = (file: MatchFile, row: MatchLyra) =>
  isSameSign(file, row) &&
  file.cents !== row.cents &&
  Math.abs(file.cents - row.cents) <= toleranceFor(file.cents);

const wordsOf = (name: string) =>
  new Set(
    name
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter(word => word.length > 1)
  );

const nameOverlap = (a: string, b: string) => {
  const words = wordsOf(b);

  return [...wordsOf(a)].filter(word => words.has(word)).length;
};
