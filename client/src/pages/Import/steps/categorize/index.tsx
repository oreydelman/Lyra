import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Column from '@/components/shared/layout/containers/Column';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import CardStepHeader from '@/pages/Import/steps/categorize/CardStepHeader';
import CategorizeProgress from '@/pages/Import/steps/categorize/CategorizeProgress';
import DesktopCategorizeView from '@/pages/Import/steps/categorize/DesktopCategorizeView';
import MobileCategorizeView from '@/pages/Import/steps/categorize/MobileCategorizeView';
import { useActiveCardRows } from '@/pages/Import/steps/categorize/useActiveCardRows';
import { useBulkRowEdits } from '@/pages/Import/steps/categorize/useBulkRowEdits';
import { useCardNavigation } from '@/pages/Import/steps/categorize/useCardNavigation';

const CategorizeStep = () => {
  const { t } = useTranslation('transactions');
  const { deleteRows, setCanProceed, cards, activeCardIndex, setNextDisabledReason } =
    useImportWizard();
  const isMobile = useIsSmallScreen();
  const { isMultiCard, activeCardKey, visibleRows, isInActiveCard, toGlobalIndex } =
    useActiveCardRows();
  const bulkEdits = useBulkRowEdits(isInActiveCard);
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');

  const total = visibleRows.length;
  const categorizedCount = visibleRows.filter(row => row.categoryId !== null).length;
  const allCategorized = categorizedCount === total;

  useEffect(() => {
    setCanProceed(allCategorized);
    setNextDisabledReason(allCategorized ? null : t('importWizard.categorize.finishFirst'));

    return () => {
      setNextDisabledReason(null);
    };
  }, [allCategorized, setCanProceed, setNextDisabledReason, t]);

  useCardNavigation(isMultiCard);

  const CategorizeView = isMobile ? MobileCategorizeView : DesktopCategorizeView;

  return (
    <Column flex={1} minHeight={0} height="100%" spacing={2}>
      {isMultiCard && activeCardKey !== null && (
        <CardStepHeader
          cardKey={activeCardKey}
          currentIndex={activeCardIndex}
          totalCards={cards.length}
          rowCount={total}
        />
      )}
      <CategorizeProgress categorizedCount={categorizedCount} total={total} />
      <CategorizeView
        rows={visibleRows}
        hasRefunds={visibleRows.some(row => row.amount < 0)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAssign={(categoryId, localIndices) =>
          bulkEdits.assignRows(categoryId, localIndices.map(toGlobalIndex))
        }
        onRenameRow={(localIdx, name) => bulkEdits.renameRow(toGlobalIndex(localIdx), name)}
        onDeleteRows={localIndices => deleteRows(localIndices.map(toGlobalIndex))}
        bulkAssign={bulkEdits.bulkAssign}
        onConfirmBulkAssign={bulkEdits.confirmBulkAssign}
        onDismissBulkAssign={bulkEdits.dismissBulkAssign}
        bulkRename={bulkEdits.bulkRename}
        onConfirmBulkRename={bulkEdits.confirmBulkRename}
        onDismissBulkRename={bulkEdits.dismissBulkRename}
      />
    </Column>
  );
};

export default CategorizeStep;
