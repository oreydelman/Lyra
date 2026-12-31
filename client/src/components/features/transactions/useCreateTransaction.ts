import {
  CreateRecurringTemplateDTO,
  CreateTransactionDTO,
  TransactionFormValues,
} from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { usePaymentMethods } from '@/hooks/entities/usePaymentMethods';
import { useApiMutation } from '@/hooks/useApiMutation';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import { useUploadPendingFiles } from '@/pages/Transactions/components/Attachments/useUploadPendingFiles';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { RecurringTemplateCreationResult, TransactionMutationResult } from '@/types/Transaction';
import { isBeforeBillingDay } from '@/utils/entities/cardCycle';
import { markJustAdded } from '@/utils/entities/justAddedTransactions';
import { mapToCreatePayload, mapToRecurringTemplatePayload } from '@/utils/entities/transaction';

export const useCreateTransaction = (attachments: AttachmentsController) => {
  const { t, i18n } = useTranslation('transactions');
  const { alertSuccess, alertError } = useSnackbar();
  const { paymentMethods } = usePaymentMethods();
  const queryClient = useQueryClient();
  const { uploadToTransaction, uploadToOccurrence } = useUploadPendingFiles(attachments);

  const createTransaction = useApiMutation<
    ApiResponse<TransactionMutationResult>,
    CreateTransactionDTO
  >({
    method: 'post',
    url: API_ROUTES.TRANSACTIONS,
    queryKeysToInvalidate: [
      queryKeys.allTransactions(),
      ['transactionSummary'],
      queryKeys.quickChips(),
      queryKeys.categories(),
      queryKeys.allGoals(),
    ],
    options: {
      onSuccess: response => {
        markJustAdded(response.data.transaction._id);
        queryClient.setQueryData(queryKeys.accounts(), {
          success: true,
          data: response.data.accounts,
        });
      },
    },
  });

  const createRecurringTemplate = useApiMutation<
    ApiResponse<RecurringTemplateCreationResult>,
    CreateRecurringTemplateDTO
  >({
    method: 'post',
    url: API_ROUTES.RECURRING_TEMPLATES_WITH_TRANSACTIONS,
    queryKeysToInvalidate: [
      queryKeys.allTransactions(),
      ['transactionSummary'],
      queryKeys.quickChips(),
      queryKeys.categories(),
      queryKeys.accounts(),
      queryKeys.allGoals(),
    ],
  });

  const alertCreated = ({ paymentMethod, date }: TransactionFormValues) => {
    const selectedPm = paymentMethods.find(pm => pm._id === paymentMethod);
    const billingDay = selectedPm?.type === 'Credit Card' ? selectedPm.billingDay : undefined;
    const parsedDate = date && dayjs(date).isValid() ? dayjs(date) : null;

    if (billingDay && parsedDate && isBeforeBillingDay(parsedDate, billingDay)) {
      const prevMonth = parsedDate.subtract(1, 'month').locale(i18n.language).format('MMMM');
      alertSuccess(t('messages.createSuccessBillingCycle', { month: prevMonth }));
    } else {
      alertSuccess(t('messages.createSuccess'));
    }
  };

  return async (data: TransactionFormValues): Promise<boolean> => {
    try {
      if (data.recurrence === 'None') {
        const created = await createTransaction.mutateAsync(mapToCreatePayload(data));
        // The files keep uploading after the form closed or was cleared for the next transaction.
        void uploadToTransaction(created.data.transaction._id);
      } else {
        const created = await createRecurringTemplate.mutateAsync(
          mapToRecurringTemplatePayload(data)
        );
        void uploadToOccurrence(created.data.template._id, data.date!);
      }

      alertCreated(data);

      return true;
    } catch (err) {
      alertError(t('messages.createError'));
      console.error('❌ Failed to create transaction:', err);

      return false;
    }
  };
};
