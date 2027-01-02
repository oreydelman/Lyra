import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import CreateTransactionDialog from '@/components/features/transactions/CreateTransactionDialog';
import UndoToast from '@/components/shared/feedback/RingToast/UndoToast';
import { API_ROUTES } from '@/constants/Routes';
import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { useAccounts } from '@/hooks/entities/useAccounts';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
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

// A moved row's date can sit in another month than the occurrence it stands for.
const occurrenceDateOf = (tx: ExpandedTransactionDto) =>
  tx.occurrenceMonth ? `${tx.occurrenceMonth}-01` : undefined;

const TransactionDialogs = ({ isCreateDialogOpen, closeCreateDialog }: TransactionDialogsProps) => {
  const { t } = useTranslation('transactions');
  const {
    selectedTransaction,
    setSelectedTransaction,
    transactionAction,
    setTransactionAction,
    pendingDelete: { pendingDelete, triggerDelete, undoDelete, onExpire },
  } = useTransactionPageData();
  const { accounts } = useAccounts();
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const formatAmount = useCurrencyFormatter();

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

  const describeDeleted = ({ name, amount, category }: ExpandedTransactionDto) => ({
    icon: category?.icon,
    color: category?.color,
    detail: [name || (category && getCategoryName(category)), formatAmount(amount)].filter(Boolean).join(' · '),
  });

  const resetSelectedTransaction = () => {
    setSelectedTransaction(undefined);
    setTransactionAction(undefined);
  };

  const singleDeleteTriggered = useRef(false);

  const startSingleDelete = (transaction: ExpandedTransactionDto) => {
    const id = transaction.originalId ?? transaction._id;

    // An upcoming occurrence has no record to delete, so its series leaves the month out instead.
    if (transaction.isVirtual && transaction.templateId) {
      triggerDelete(transaction, {
        method: 'POST',
        url: API_ROUTES.RECURRING_TEMPLATES_SKIP(transaction.templateId),
        data: { occurrenceDate: occurrenceDateOf(transaction) ?? transaction.date },
      });

      return;
    }

    triggerDelete(transaction, { method: 'DELETE', url: `${API_ROUTES.TRANSACTIONS}/${id}` });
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
          deleteSingleOccurrence={() => startSingleDelete(selectedTransaction)}
          deleteThisAndFutureOccurrences={() => {
            const tx = selectedTransaction;

            if (tx.date && tx.templateId) {
              triggerDelete(tx, {
                method: 'POST',
                url: API_ROUTES.RECURRING_TEMPLATES_DEACTIVATE_FROM(tx.templateId),
                data: { fromDate: tx.date, occurrenceDate: occurrenceDateOf(tx) },
              });
            }
          }}
        />
      )}
      <UndoToast
        isOpen={!!pendingDelete}
        actionKey={pendingDelete?.transactionId}
        title={t('messages.transactionDeleted')}
        {...(pendingDelete && describeDeleted(pendingDelete.transaction))}
        onUndo={undoDelete}
        onExpire={onExpire}
      />
    </>
  );
};

export default TransactionDialogs;
