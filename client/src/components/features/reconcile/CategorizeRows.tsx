import { Button, DialogActions, DialogContent } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import BackButton from '@/components/features/reconcile/BackButton';
import { ReconcileFlow, RowToAdd } from '@/components/features/reconcile/useReconcileFlow';
import { useImportWizard } from '@/pages/Import/ImportWizardContext';
import CategorizeStep from '@/pages/Import/steps/categorize';
import { SINGLE_CARD_KEY, WizardRow } from '@/pages/Import/types/importWizard';

interface CategorizeRowsProps {
  flow: ReconcileFlow;
}

// The wizard copies rows when it edits them, so this id survives renames and categorizing.
type TrackedRow = WizardRow & { sourceId: string };

const CategorizeRows = ({ flow }: CategorizeRowsProps) => {
  const { t } = useTranslation('reconcile');
  const { rows, setRows } = useImportWizard();
  const sourceRows = useRef(flow.selectedRows);

  useEffect(() => {
    const seeded: TrackedRow[] = sourceRows.current.map(({ id, date, name, amount }) => ({
      sourceId: id,
      date,
      name,
      amount,
      selected: false,
      categoryId: null,
      card: SINGLE_CARD_KEY,
    }));

    setRows(seeded);
  }, [setRows]);

  const addRows = (withCategories: boolean) =>
    flow.addRows(
      (rows as TrackedRow[]).flatMap(({ sourceId, name, categoryId }): RowToAdd[] => {
        const source = sourceRows.current.find(row => row.id === sourceId);

        if (!source) {
          return [];
        }

        return [{ ...source, name, ...(withCategories && categoryId && { categoryId }) }];
      })
    );

  return (
    <>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', height: '70dvh' }}>
        <Column flex={1} minHeight={0} spacing={1}>
          <BackButton goBack={() => flow.goTo('results')} />
          <CategorizeStep />
        </Column>
      </DialogContent>
      <DialogActions>
        <Button
          color="inherit"
          disabled={!rows.length || flow.isAdding}
          onClick={() => addRows(false)}
        >
          {t('categorize.skip')}
        </Button>
        <Button
          variant="contained"
          disabled={!rows.length}
          loading={flow.isAdding}
          onClick={() => addRows(true)}
        >
          {t('categorize.add', { count: rows.length })}
        </Button>
      </DialogActions>
    </>
  );
};

export default CategorizeRows;
