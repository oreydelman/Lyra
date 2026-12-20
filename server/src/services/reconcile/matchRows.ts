const MAX_DAYS_APART = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface MatchableFileRow {
  date: string;
  cents: number;
  // Present only on installment rows, whose purchase date says nothing about when they were charged.
  chargeDate?: string;
}

export interface MatchCandidate {
  id: string;
  date: string;
  chargeDate: string;
  cents: number;
}

const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / DAY_MS;

const findClosest = (row: MatchableFileRow, candidates: MatchCandidate[], usedIds: Set<string>) =>
  candidates
    .filter(c => !usedIds.has(c.id) && c.cents === row.cents)
    .filter(c => daysApart(c.date, row.date) <= MAX_DAYS_APART || c.chargeDate === row.chargeDate)
    .sort((a, b) => daysApart(a.date, row.date) - daysApart(b.date, row.date))[0];

// One Lyra row can explain only one file row, so two identical purchases need two rows in Lyra.
export const matchRows = (rows: MatchableFileRow[], candidates: MatchCandidate[]) => {
  const usedIds = new Set<string>();
  const matchedIndices = new Set<number>();
  const byPrecision = rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => Number(!!a.row.chargeDate) - Number(!!b.row.chargeDate));

  for (const maxDays of [0, 1, MAX_DAYS_APART, Infinity]) {
    for (const { row, index } of byPrecision) {
      if (matchedIndices.has(index)) {
        continue;
      }

      const match = findClosest(row, candidates, usedIds);

      if (match && daysApart(match.date, row.date) <= maxDays) {
        usedIds.add(match.id);
        matchedIndices.add(index);
      }
    }
  }

  return { matchedIndices, usedIds };
};
