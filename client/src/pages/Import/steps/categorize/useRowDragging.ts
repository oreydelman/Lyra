import { useState } from 'react';

import { useImportWizard } from '@/pages/Import/ImportWizardContext';

export const useRowDragging = (globalIndices: number[]) => {
  const { rows } = useImportWizard();
  const [draggingIndices, setDraggingIndices] = useState<number[]>([]);
  const [overId, setOverId] = useState<string | null>(null);

  const startDragging = (globalIdx: number) => {
    if (rows[globalIdx].selected) {
      setDraggingIndices(globalIndices.filter(i => rows[i].selected));
    } else {
      setDraggingIndices([globalIdx]);
    }
  };

  const stopDragging = () => {
    setDraggingIndices([]);
    setOverId(null);
  };

  const draggingLocalIndices = draggingIndices
    .map(globalIdx => globalIndices.indexOf(globalIdx))
    .filter(i => i >= 0);

  return { draggingLocalIndices, overId, setOverId, startDragging, stopDragging };
};
