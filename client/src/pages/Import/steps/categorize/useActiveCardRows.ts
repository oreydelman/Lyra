import { useMemo } from 'react';

import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import { WizardRow } from '@/pages/Import/types/importWizard';
import { hasMultipleCards } from '@/pages/Import/utils/cardKeys';

export const useActiveCardRows = () => {
  const { rows, cards, activeCardIndex } = useImportWizard();
  const isMultiCard = hasMultipleCards(cards);
  const activeCardKey = isMultiCard ? cards[activeCardIndex] : null;

  const globalIndices = useMemo(() => {
    if (!isMultiCard) {
      return rows.map((_, i) => i);
    }

    return rows.map((r, i) => (r.card === activeCardKey ? i : -1)).filter(i => i >= 0);
  }, [rows, isMultiCard, activeCardKey]);

  const visibleRows = useMemo(
    () => globalIndices.map(globalIdx => rows[globalIdx]),
    [globalIndices, rows]
  );

  const isInActiveCard = (row: WizardRow) => !isMultiCard || row.card === activeCardKey;

  const toGlobalIndex = (localIdx: number) => globalIndices[localIdx];

  return {
    isMultiCard,
    activeCardKey,
    globalIndices,
    visibleRows,
    isInActiveCard,
    toGlobalIndex,
  };
};
