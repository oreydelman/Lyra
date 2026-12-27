import { hashKey } from '@tanstack/react-query';

const FRESH_FOR_MS = 10_000;
const openingQueryHashes = new Set<string>();

export const markAsOpeningData = (queryKey: unknown[]) => {
  openingQueryHashes.add(hashKey(queryKey));
};

interface FetchedQuery {
  queryHash: string;
  state: { dataUpdateCount: number };
}

// A screen asks for its data again every time it opens. The one exception is what was loaded while the
// app was opening: the first screen shows that answer instead of sending the same request twice.
export const openingStaleTime = ({ queryHash, state }: FetchedQuery) =>
  openingQueryHashes.has(queryHash) && state.dataUpdateCount === 1 ? FRESH_FOR_MS : 0;
