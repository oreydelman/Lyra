import { useFittingRowCount } from '@/hooks/common/useFittingRowCount';
import { useIsLargeScreen } from '@/hooks/common/useIsLargeScreen';

const COMPACT_ROW_COUNT = 5;
const MIN_FIT_ROW_COUNT = 3;
const MAX_FIT_ROW_COUNT = 15;
const ROW_GAP_PX = 8;

// Large screens show as many rows as fit the card, others a fixed few.
export const useRecentRowLimit = () => (useIsLargeScreen() ? MAX_FIT_ROW_COUNT : COMPACT_ROW_COUNT);

export const useRecentRowCount = (renderedRowCount = COMPACT_ROW_COUNT) => {
  const isFitMode = useIsLargeScreen();
  const { containerRef, count } = useFittingRowCount({
    isEnabled: isFitMode,
    fallbackCount: COMPACT_ROW_COUNT,
    minCount: MIN_FIT_ROW_COUNT,
    maxCount: MAX_FIT_ROW_COUNT,
    rowGap: ROW_GAP_PX,
    renderedRowCount,
  });

  return { containerRef, count, isFitMode };
};
