import { useState } from 'react';

const PAGE_SIZE = 10;

// A long list grows ten rows at a time, so the dialog doesn't open on a wall of rows.
export const useVisibleRows = <T>(rows: T[]) => {
  const [limit, setLimit] = useState(PAGE_SIZE);

  return {
    visibleRows: rows.slice(0, limit),
    hiddenCount: rows.length - limit,
    showMore: () => setLimit(current => current + PAGE_SIZE),
  };
};
