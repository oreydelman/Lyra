import { zodResolver } from '@hookform/resolvers/zod';
import {
  MaterializeRecurringOccurrenceDTO,
  SplitRecurringTemplateDTO,
  TransactionFormSchema,
  TransactionFormValues,
  UpdateTransactionDTO,
} from '@lyra/shared';
import { Button, CircularProgress, DialogActions, DialogContent } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import LyraDialog, { BaseDialogProps } from '@/components/dialogs/LyraDialog';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useIsRecurringBill } from '@/hooks/entities/useIsRecurringBill';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAttachmentItems } from '@/pages/Transactions/components/Attachments/useAttachmentItems';
import EditRecurringTransactionDialog from '@/pages/Transactions/components/EditRecurringTransactionDialog';
import TransactionForm from '@/pages/Transactions/components/TransactionForm';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { ExpandedTransactionDto, TransactionMutationResult } from '@/types/Transaction';
import {
  mapToMaterializePayload,
  mapToTemplateChangesPayload,
  mapToUpdatePayload,
} from '@/utils/entities/transaction';

interface EditTransactionDialogProps extends BaseDialogProps {
  transaction: ExpandedTransactionDto;
}

const EditTransactionDialog = ({
  transaction,
  isOpen,
  closeDialog,
}: EditTransactionDialogProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');
  const { alertSuccess, alertError } = useSnackbar();
  const [pendingData, setPendingData] = useState<TransactionFormValues | null>(null);
  const isSmallScreen = useIsSmallScreen();
  const queryClient = useQueryClient();
  const { isRecurringBill, isLoading: isLoadingTemplate } = useIsRecurringBill(
    transaction.templateId
  );
  const realTransactionId = transaction.originalId ?? transaction._id;
  const attachments = useAttachmentItems({
    transactionId: realTransactionId,
    initialAttachments: transaction.attachments,
  });

  const methods = useForm<TransactionFormValues>({
    resolver: zodResolver(TransactionFormSchema),
    defaultValues: {
      name: transaction.name || undefined,
      amount: transaction.amount,
      date: transaction.date ? transaction.date.split('T')[0] : undefined,
      recurrence: 'None',
      belongToPreviousMonth: transaction.belongToPreviousMonth,
      type: transaction.type,
      paymentMethod: transaction?.paymentMethod?._id,
      category: transaction.type === 'Transfer' ? '' : (transaction?.category?._id ?? ''),
      account: transaction?.account?._id,
      fromAccount: transaction?.fromAccount?._id,
      toAccount: transaction?.toAccount?._id,
      note: transaction.note,
    },
    mode: 'all',
  });

  const updateTransaction = useApiMutation<
    ApiResponse<TransactionMutationResult>,
    UpdateTransactionDTO
  >({
    method: 'put',
    url: `${API_ROUTES.TRANSACTIONS}/${transaction?.originalId ?? transaction._id}`,
    queryKeysToInvalidate: [
      queryKeys.allTransactions(),
      ['transactionSummary'],
      queryKeys.quickChips(),
      queryKeys.categories(),
    ],
    options: {
      onSuccess: response => {
        queryClient.setQueryData(queryKeys.accounts(), {
          success: true,
          data: response.data.accounts,
        });
      },
    },
  });

  const splitTemplate = useApiMutation<unknown, SplitRecurringTemplateDTO>({
    method: 'put',
    url: API_ROUTES.RECURRING_TEMPLATES_SPLIT(transaction.templateId ?? ''),
    queryKeysToInvalidate: [
      queryKeys.allTransactions(),
      ['transactionSummary'],
      queryKeys.quickChips(),
      queryKeys.categories(),
      queryKeys.accounts(),
    ],
  });

  const materializeOccurrence = useApiMutation<unknown, MaterializeRecurringOccurrenceDTO>({
    method: 'post',
    url: API_ROUTES.RECURRING_TEMPLATES_MATERIALIZE(transaction.templateId ?? ''),
    queryKeysToInvalidate: [
      queryKeys.allTransactions(),
      ['transactionSummary'],
      queryKeys.quickChips(),
      queryKeys.categories(),
      queryKeys.accounts(),
    ],
  });

  const isSaving =
    updateTransaction.isPending || splitTemplate.isPending || materializeOccurrence.isPending;

  const submitEdit = async (data: TransactionFormValues) => {
    if (transaction.templateId) {
      setPendingData(data);
      return;
    }

    await editSingleOccurrence(data);
  };

  const editSingleOccurrence = async (data: TransactionFormValues) => {
    try {
      if (transaction.isVirtual && transaction.templateId && transaction.date) {
        await materializeOccurrence.mutateAsync(mapToMaterializePayload(data, transaction.date));
      } else {
        await updateTransaction.mutateAsync(mapToUpdatePayload(data));
      }

      alertSuccess(t('messages.updateSuccess'));
      methods.reset();
      closeDialog();
    } catch (err) {
      alertError(t('messages.updateError'));
    }
  };

  const editThisAndFutureOccurrences = async (data: TransactionFormValues) => {
    if (!transaction.templateId || !transaction.date) {
      return;
    }

    try {
      await splitTemplate.mutateAsync(mapToTemplateChangesPayload(data, transaction.date, transaction.occurrenceMonth));
      alertSuccess(t('messages.updateSuccess'));
      methods.reset();
      closeDialog();
    } catch (err) {
      alertError(t('messages.updateError'));
    }
  };

  return (
    <>
      <FormProvider {...methods}>
        <LyraDialog
          isOpen={isOpen}
          closeDialog={() => {
            methods.reset();
            closeDialog();
          }}
          title={t('actions.edit')}
          maxWidth={isSmallScreen ? 'xs' : 'sm'}
        >
          <form onSubmit={methods.handleSubmit(submitEdit)} noValidate>
            <DialogContent sx={{ pt: 1 }}>
              <TransactionForm
                disableTypeSelector={isRecurringBill || isLoadingTemplate}
                hideRecurrence
                attachments={transaction.isVirtual ? undefined : attachments}
                attachmentsTransactionId={realTransactionId}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={closeDialog} variant="outlined">
                {tCommon('buttons.cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={isSaving || attachments.isBusy}>
                {isSaving ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  tCommon('buttons.update')
                )}
              </Button>
            </DialogActions>
          </form>
        </LyraDialog>
      </FormProvider>
      {pendingData && (
        <EditRecurringTransactionDialog
          isOpen={pendingData !== null}
          closeDialog={() => setPendingData(null)}
          editSingleOccurrence={() => editSingleOccurrence(pendingData)}
          editThisAndFutureOccurrences={() => editThisAndFutureOccurrences(pendingData)}
        />
      )}
    </>
  );
};

export default EditTransactionDialog;
