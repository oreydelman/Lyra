import { useTranslation } from 'react-i18next';

import { saveOccurrence } from '@/api/recurringTemplates';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import { useSnackbar } from '@/providers/SnackbarProvider';

export const useUploadPendingFiles = (attachments: AttachmentsController) => {
  const { t } = useTranslation('transactions');
  const { alertError } = useSnackbar();
  const hasPending = attachments.items.some(({ status }) => status === 'pending');

  const uploadToTransaction = async (transactionId: string) => {
    const failedCount = await attachments.uploadPending(transactionId);

    if (failedCount > 0) {
      alertError(t('attachments.errors.savedButUploadFailed'));
    }
  };

  // An upcoming payment is only a forecast, so it gets a record of its own to hold the files.
  const uploadToOccurrence = async (templateId: string, occurrenceDate: string) => {
    if (!hasPending) {
      return;
    }

    try {
      const saved = await saveOccurrence(templateId, occurrenceDate);
      await uploadToTransaction(saved._id);
    } catch {
      alertError(t('attachments.errors.savedButUploadFailed'));
    }
  };

  return { hasPending, uploadToTransaction, uploadToOccurrence };
};
