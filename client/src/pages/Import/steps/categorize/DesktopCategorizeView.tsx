import Row from '@/components/shared/layout/containers/Row';
import { useCategories } from '@/hooks/entities/useCategories';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import BulkAssignPrompt from '@/pages/Import/steps/categorize/BulkAssignPrompt';
import BulkRenamePrompt from '@/pages/Import/steps/categorize/BulkRenamePrompt';
import CategoryPanel from '@/pages/Import/steps/categorize/CategoryPanel';
import TransactionPanel from '@/pages/Import/steps/categorize/TransactionPanel';
import { useActiveCardRows } from '@/pages/Import/steps/categorize/useActiveCardRows';
import { useRowDragging } from '@/pages/Import/steps/categorize/useRowDragging';
import { CategorizeViewProps } from '@/pages/Import/types/importWizard';

const DesktopCategorizeView = ({
  rows,
  hasRefunds,
  activeTab,
  onTabChange,
  onAssign,
  onRenameRow,
  onDeleteRows,
  bulkAssign,
  onConfirmBulkAssign,
  onDismissBulkAssign,
  bulkRename,
  onConfirmBulkRename,
  onDismissBulkRename,
}: CategorizeViewProps) => {
  const { rows: allRows, toggleRowSelected, toggleAllSelected } = useImportWizard();
  const { categories, expenseCategories, incomeCategories } = useCategories();
  const { isMultiCard, globalIndices, toGlobalIndex } = useActiveCardRows();
  const { draggingLocalIndices, overId, setOverId, startDragging, stopDragging } =
    useRowDragging(globalIndices);

  const toggleAllInActiveCard = () => {
    if (!isMultiCard) {
      toggleAllSelected();

      return;
    }

    const areAllSelected = rows.every(row => row.selected);

    globalIndices
      .filter(i => allRows[i].selected === areAllSelected)
      .forEach(i => toggleRowSelected(i));
  };

  const assignDroppedRows = (categoryId: string, localIndices: number[]) => {
    onAssign(categoryId, localIndices);
    stopDragging();
  };

  return (
    <>
      <Row flex={1} minHeight={0} spacing={2} alignItems="stretch">
        <TransactionPanel
          rows={rows}
          categories={categories}
          activeTab={hasRefunds ? activeTab : undefined}
          onTabChange={hasRefunds ? onTabChange : undefined}
          hasRefunds={hasRefunds}
          draggingIndices={draggingLocalIndices}
          onToggleSelected={localIdx => toggleRowSelected(toGlobalIndex(localIdx))}
          onToggleAll={toggleAllInActiveCard}
          onDragStart={localIdx => startDragging(toGlobalIndex(localIdx))}
          onDragEnd={stopDragging}
          onRenameRow={onRenameRow}
          onDeleteSelected={onDeleteRows}
        />
        <CategoryPanel
          categories={activeTab === 'income' ? incomeCategories : expenseCategories}
          rows={rows}
          draggingIndices={draggingLocalIndices}
          overId={overId}
          onSetOverId={setOverId}
          onAssign={assignDroppedRows}
        />
      </Row>
      {bulkAssign && (
        <BulkAssignPrompt
          merchantName={bulkAssign.name}
          count={bulkAssign.indices.length}
          onConfirm={onConfirmBulkAssign}
          onDismiss={onDismissBulkAssign}
        />
      )}
      {bulkRename && (
        <BulkRenamePrompt
          oldName={bulkRename.oldName}
          newName={bulkRename.newName}
          count={bulkRename.indices.length}
          onConfirm={onConfirmBulkRename}
          onDismiss={onDismissBulkRename}
        />
      )}
    </>
  );
};

export default DesktopCategorizeView;
