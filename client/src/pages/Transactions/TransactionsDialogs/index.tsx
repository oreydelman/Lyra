import { UndoSnackbar } from '@oreydelman/myui/ui';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import { API_ROUTES } from '@/constants/Routes';
import { usePendingDelete } from '@/hooks/common/usePendingDelete';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useCategories } from '@/hooks/entities/useCategories';
import EditTransactionDialog from '@/pages/Transactions/components/EditTransactionDialog';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import DeleteRecurringTransactionDialog from '@/pages/Transactions/TransactionsDialogs/DeleteRecurringTransactionDialog';
import DeleteTransactionWithFilesDialog from '@/pages/Transactions/TransactionsDialogs/DeleteTransactionWithFilesDialog';
import RequireSetupDialog from '@/pages/Transactions/TransactionsDialogs/RequireSetupDialog';
import { ExpandedTransactionDto } from '@/types/Transaction';

interface TransactionDialogsProps {
  isCreateDialogOpen: boolean;
  closeCreateDialog: () => void;
}

const TransactionDialogs = ({ isCreateDialogOpen, closeCreateDialog }: TransactionDialogsProps) => {
  const { t } = useTranslation('transactions');
  const { selectedTransaction, setSelectedTransaction, transactionAction, setTransactionAction } =
    useTransactionPageData();
  const { accounts } = useAccounts();
  const { categories } = useCategories();
  const { pendingDelete, triggerDelete, undoDelete, onExpire } = usePendingDelete();

  const hasSelectedTransaction = !!selectedTransaction;
  const isEditOpen = hasSelectedTransaction && transactionAction === 'edit';
  const isDeleteOpen = hasSelectedTransaction && transactionAction === 'delete';
  const isRecurringTransaction = !!selectedTransaction?.templateId;
  const attachmentCount = selectedTransaction?.attachments?.length ?? 0;
  const hasAttachments = attachmentCount > 0;
  const isSingleDeleteOpen = isDeleteOpen && !isRecurringTransaction;
  const isFilesDeleteConfirmOpen = isSingleDeleteOpen && hasAttachments;
  const isRecurringDeleteOpen = isDeleteOpen && isRecurringTransaction;
  const needsSetup = !accounts?.length || !categories?.length;

  const resetSelectedTransaction = () => {
    setSelectedTransaction(undefined);
    setTransactionAction(undefined);
  };

  const singleDeleteTriggered = useRef(false);

  const startSingleDelete = (transaction: ExpandedTransactionDto) => {
    const id = transaction.originalId ?? transaction._id;

    triggerDelete(transaction, async () => {
      await api.delete(`${API_ROUTES.TRANSACTIONS}/${id}`);
    });
  };

  useEffect(() => {
    if (
      !isSingleDeleteOpen ||
      hasAttachments ||
      !selectedTransaction ||
      singleDeleteTriggered.current
    ) {
      return;
    }

    singleDeleteTriggered.current = true;
    startSingleDelete(selectedTransaction);
    resetSelectedTransaction();
  }, [isSingleDeleteOpen, hasAttachments, selectedTransaction]);

  useEffect(() => {
    if (!isSingleDeleteOpen) {
      singleDeleteTriggered.current = false;
    }
  }, [isSingleDeleteOpen]);

  if (needsSetup) {
    return (
      <RequireSetupDialog
        isCreateDialogOpen={isCreateDialogOpen}
        closeCreateDialog={closeCreateDialog}
      />
    );
  }

  return (
    <>
      {isCreateDialogOpen && (
        <CreateTransactionDialog isOpen={isCreateDialogOpen} closeDialog={closeCreateDialog} />
      )}
      {isEditOpen && selectedTransaction && (
        <EditTransactionDialog
          isOpen={!!selectedTransaction}
          closeDialog={resetSelectedTransaction}
          transaction={selectedTransaction}
        />
      )}
      {isFilesDeleteConfirmOpen && selectedTransaction && (
        <DeleteTransactionWithFilesDialog
          isOpen
          closeDialog={resetSelectedTransaction}
          fileCount={attachmentCount}
          confirmDelete={() => {
            startSingleDelete(selectedTransaction);
            resetSelectedTransaction();
          }}
        />
      )}
      {isRecurringDeleteOpen && selectedTransaction && (
        <DeleteRecurringTransactionDialog
          isOpen={!!selectedTransaction}
          closeDialog={resetSelectedTransaction}
          hasAttachments={hasAttachments}
          deleteSingleOccurrence={() => {
            const tx = selectedTransaction;
            const id = tx.originalId ?? tx._id;

            triggerDelete(tx, async () => {
              await api.delete(`${API_ROUTES.TRANSACTIONS}/${id}`);
            });
          }}
          deleteThisAndFutureOccurrences={() => {
            const tx = selectedTransaction;

            if (tx.date && tx.templateId) {
              triggerDelete(tx, async () => {
                await api.post(API_ROUTES.RECURRING_TEMPLATES_DEACTIVATE_FROM(tx.templateId!), {
                  fromDate: tx.date,
                });
              });
            }
          }}
        />
      )}
      <UndoSnackbar
        open={!!pendingDelete}
        message={t('messages.transactionDeleted')}
        undoLabel={t('common:buttons.undo')}
        onUndo={undoDelete}
        onExpire={onExpire}
      />
    </>
  );
};

export default TransactionDialogs;
