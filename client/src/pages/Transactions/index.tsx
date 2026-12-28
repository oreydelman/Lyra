import { Paper } from '@mui/material';
import { Column, PageLayout } from '@oreydelman/myui/layout';
import { usePrimaryAction } from '@oreydelman/myui/shell';
import { FormProvider, useForm } from 'react-hook-form';

import { useHasAnyTransaction } from '@/hooks/business/useHasAnyTransaction';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useOpen } from '@/hooks/common/useOpen';
import { useGhosts } from '@/hooks/entities/useGoals';
import {
  TransactionPageDataProvider,
  useTransactionPageData,
} from '@/pages/Transactions/TransactionPageDataProvider';
import TransactionDialogs from '@/pages/Transactions/TransactionsDialogs';
import TransactionsEmptyState from '@/pages/Transactions/TransactionsEmptyState';
import MobileTransactionsFilters from '@/pages/Transactions/TransactionsFilters/MobileTransactionsFilters';
import TransactionsHeader from '@/pages/Transactions/TransactionsHeader';
import TransactionsPreview from '@/pages/Transactions/TransactionsPreview';
import TransactionsToolbar from '@/pages/Transactions/TransactionsToolbar';
import { usePrefetchAdjacentMonths } from '@/pages/Transactions/usePrefetchAdjacentMonths';
import { TransactionPageFormValues } from '@/types/Transaction';

interface TransactionsBodyProps {
  openCreateDialog: () => void;
}

const TransactionsBody = ({ openCreateDialog }: TransactionsBodyProps) => {
  const isSmallScreen = useIsSmallScreen();
  const { selectedMonth, hasActiveFilters } = useTransactionPageData();

  const { hasNoTransactions } = useHasAnyTransaction();
  const { ghosts } = useGhosts(selectedMonth.format('YYYY-MM'));
  usePrefetchAdjacentMonths();

  // Decided by the whole account, not the month, so a new user never waits to move between months.
  const isFirstRun = hasNoTransactions && ghosts.length === 0 && !hasActiveFilters;

  if (isFirstRun) {
    return (
      <>
        <TransactionsHeader />
        <TransactionsEmptyState onAddManual={openCreateDialog} />
      </>
    );
  }

  if (isSmallScreen) {
    return (
      <Column height={'100%'} minHeight={0} spacing={2}>
        <TransactionsHeader />
        <MobileTransactionsFilters />
        <TransactionsPreview />
      </Column>
    );
  }

  return (
    <>
      <TransactionsHeader />
      <Paper
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          borderRadius: '16px',
        }}
      >
        <TransactionsToolbar openCreateDialog={openCreateDialog} />
        <Column flex={1} minHeight={0} sx={{ overflow: 'auto' }}>
          <TransactionsPreview />
        </Column>
      </Paper>
    </>
  );
};

export const Transactions = () => {
  const [isCreateDialogOpen, openCreateDialog, closeCreateDialog] = useOpen();
  const methods = useForm<TransactionPageFormValues>();

  usePrimaryAction(openCreateDialog);

  return (
    <PageLayout>
      <FormProvider {...methods}>
        <TransactionPageDataProvider>
          <TransactionsBody openCreateDialog={openCreateDialog} />
          <TransactionDialogs
            isCreateDialogOpen={isCreateDialogOpen}
            closeCreateDialog={closeCreateDialog}
          />
        </TransactionPageDataProvider>
      </FormProvider>
    </PageLayout>
  );
};

export default Transactions;
