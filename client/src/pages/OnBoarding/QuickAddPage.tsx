import { Grid } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { PulseIcon } from '@oreydelman/myui/ui';
import { useState } from 'react';

import lyraIcon from '@/assets/lyraIconNoBg.webp';
import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';

import AddTransactionButtons from './AddTransactionButtons';
import QuickAddPanel from './QuickAddPanel';
import SetupPanelHeader from './SetupPanelHeader';
import { QuickAddPreset } from './types';

export interface QuickAddPageProps {
  isQuickAddOpen: boolean;
  openQuickAdd: () => void;
  closeQuickAdd: () => void;
}

const QuickAddPage = ({ isQuickAddOpen, openQuickAdd, closeQuickAdd }: QuickAddPageProps) => {
  const [activePreset, setActivePreset] = useState<QuickAddPreset | undefined>();

  const openWithPreset = (preset: QuickAddPreset) => {
    setActivePreset(preset);
    openQuickAdd();
  };

  return (
    <>
      <Column
        width="100%"
        minHeight="70vh"
        justifyContent="center"
        alignItems="center"
        sx={{ px: { xs: 2, sm: 4 }, pt: { xs: 8, sm: 6 }, pb: { xs: 4, sm: 6 } }}
      >
        <Grid
          container
          spacing={{ xs: 4, sm: 8 }}
          alignItems="center"
          justifyContent="center"
          sx={{ maxWidth: 1000, width: '100%' }}
        >
          <Grid
            size={{ xs: 12, sm: 5 }}
            sx={{ display: { xs: 'none', sm: 'flex' }, justifyContent: 'center' }}
            order={{ xs: 1, sm: 2 }}
          >
            <PulseIcon icon={lyraIcon} size={160} />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }} order={{ xs: 2, sm: 1 }}>
            <Column spacing={3} alignItems={{ xs: 'center', sm: 'flex-start' }}>
              <SetupPanelHeader />
              <QuickAddPanel openWithPreset={openWithPreset} />
              <AddTransactionButtons openWithPreset={openWithPreset} />
            </Column>
          </Grid>
        </Grid>
      </Column>

      {isQuickAddOpen && (
        <CreateTransactionDialog
          isOpen={isQuickAddOpen}
          closeDialog={closeQuickAdd}
          initialType={activePreset?.type ?? 'Expense'}
          initialValues={{
            type: activePreset?.type ?? 'Expense',
            ...(activePreset?.name && { name: activePreset.name }),
            ...(activePreset?.amount && { amount: activePreset.amount }),
            ...(activePreset?.category && { category: activePreset.category }),
            ...(activePreset?.recurrence && { recurrence: activePreset.recurrence }),
          }}
        />
      )}
    </>
  );
};

export default QuickAddPage;
