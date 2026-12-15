import { useEffect, useState } from 'react';

import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import { BulkAssignState, BulkRenameState, WizardRow } from '@/pages/Import/types/importWizard';

const findRowIndices = (rows: WizardRow[], matches: (row: WizardRow, index: number) => boolean) =>
  rows.map((row, i) => (matches(row, i) ? i : -1)).filter(i => i >= 0);

export const useBulkRowEdits = (isInActiveCard: (row: WizardRow) => boolean) => {
  const { rows, activeCardIndex, updateRowCategory, updateRowName } = useImportWizard();
  const [bulkAssign, setBulkAssign] = useState<BulkAssignState | null>(null);
  const [bulkRename, setBulkRename] = useState<BulkRenameState | null>(null);

  useEffect(() => {
    setBulkAssign(null);
    setBulkRename(null);
  }, [activeCardIndex]);

  const assignRows = (categoryId: string, globalIndices: number[]) => {
    globalIndices.forEach(i => updateRowCategory(i, categoryId));

    const assignedNames = new Set(globalIndices.map(i => rows[i].name).filter(Boolean));

    for (const name of assignedNames) {
      const indices = findRowIndices(
        rows,
        (row, i) =>
          row.name === name &&
          row.categoryId === null &&
          !globalIndices.includes(i) &&
          isInActiveCard(row)
      );

      if (indices.length > 0) {
        setBulkAssign({ name, indices, categoryId });
        break;
      }
    }
  };

  const confirmBulkAssign = () => {
    if (!bulkAssign) {
      return;
    }

    bulkAssign.indices.forEach(i => updateRowCategory(i, bulkAssign.categoryId));
    setBulkAssign(null);
  };

  const renameRow = (globalIdx: number, newName: string) => {
    const oldName = rows[globalIdx].name;

    updateRowName(globalIdx, newName);

    if (!newName || newName === oldName) {
      return;
    }

    const indices = findRowIndices(
      rows,
      (row, i) => row.name === oldName && i !== globalIdx && isInActiveCard(row)
    );

    if (indices.length > 0) {
      setBulkRename({ oldName, newName, indices });
    }
  };

  const confirmBulkRename = () => {
    if (!bulkRename) {
      return;
    }

    bulkRename.indices.forEach(i => updateRowName(i, bulkRename.newName));
    setBulkRename(null);
  };

  return {
    assignRows,
    renameRow,
    bulkAssign,
    confirmBulkAssign,
    dismissBulkAssign: () => setBulkAssign(null),
    bulkRename,
    confirmBulkRename,
    dismissBulkRename: () => setBulkRename(null),
  };
};
