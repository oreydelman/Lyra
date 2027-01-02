import { ATTACHMENT_MAX_PER_TRANSACTION, AttachmentDto } from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { deleteAttachment, uploadAttachment } from '@/api/attachments';
import { queryKeys } from '@/constants/queryKeys';
import {
  AttachmentItem,
  AttachmentsController,
  toUploadedItem,
} from '@/pages/Transactions/components/Attachments/attachmentItems';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { prepareAttachmentFile, validateAttachmentFile } from '@/utils/attachments';

interface UseAttachmentItemsProps {
  transactionId?: string;
  initialAttachments?: AttachmentDto[];
}

const HTTP_FORBIDDEN = 403;
const HTTP_BAD_REQUEST = 400;
const HTTP_PAYLOAD_TOO_LARGE = 413;

export const useAttachmentItems = ({
  transactionId,
  initialAttachments = [],
}: UseAttachmentItemsProps): AttachmentsController => {
  const { t } = useTranslation('transactions');
  const { alertError, alertLimit } = useSnackbar();
  const queryClient = useQueryClient();
  const [items, setItems] = useState<AttachmentItem[]>(() =>
    initialAttachments.map(toUploadedItem)
  );
  const [preparingCount, setPreparingCount] = useState(0);
  const keyCounter = useRef(0);

  const patchItem = (key: string, patch: Partial<AttachmentItem>) =>
    setItems(prev => prev.map(item => (item.key === key ? { ...item, ...patch } : item)));

  const refreshAfterFileChange = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.allTransactions() }),
      queryClient.invalidateQueries({ queryKey: queryKeys.storageUsage() }),
    ]);

  const alertUploadError = (err: unknown) => {
    const status = isAxiosError(err) ? err.response?.status : undefined;

    if (status === HTTP_FORBIDDEN) {
      alertError(t('attachments.errors.premiumRequired'));
    } else if (status === HTTP_PAYLOAD_TOO_LARGE) {
      alertLimit(t('attachments.errors.storageFull'), 'Folder');
    } else if (status === HTTP_BAD_REQUEST) {
      alertError(t('attachments.errors.notAllowed'));
    } else {
      alertError(t('attachments.errors.uploadFailed'));
    }
  };

  const uploadItem = async (key: string, file: File, targetTransactionId: string) => {
    patchItem(key, { status: 'uploading' });

    try {
      const saved = await uploadAttachment(targetTransactionId, file);
      patchItem(key, { status: 'uploaded', fileId: saved.fileId, file: undefined });
      await refreshAfterFileChange();

      return true;
    } catch (err) {
      patchItem(key, { status: 'failed' });
      alertUploadError(err);

      return false;
    }
  };

  const buildItem = (file: File): AttachmentItem => {
    keyCounter.current += 1;

    return {
      key: `local-${keyCounter.current}`,
      name: file.name,
      mime: file.type,
      size: file.size,
      status: transactionId ? 'uploading' : 'pending',
      file,
    };
  };

  const prepareFile = async (file: File) => {
    const validationError = validateAttachmentFile(file);

    if (validationError) {
      alertError(t(`attachments.errors.${validationError}`));

      return null;
    }

    try {
      return await prepareAttachmentFile(file);
    } catch {
      alertError(t('attachments.errors.unreadable'));

      return null;
    }
  };

  const addFiles = async (files: File[]) => {
    const room = ATTACHMENT_MAX_PER_TRANSACTION - items.length;

    if (files.length > room) {
      alertLimit(
        t('attachments.errors.tooMany', { max: ATTACHMENT_MAX_PER_TRANSACTION }),
        'Folder'
      );
    }

    // A file is not listed until it is prepared, so preparing has to count as busy on its own.
    setPreparingCount(count => count + 1);

    for (const original of files.slice(0, Math.max(room, 0))) {
      const prepared = await prepareFile(original);

      if (!prepared) {
        continue;
      }

      const item = buildItem(prepared);
      setItems(prev => [...prev, item]);

      if (transactionId) {
        void uploadItem(item.key, prepared, transactionId);
      }
    }

    setPreparingCount(count => count - 1);
  };

  const retryItem = async (key: string) => {
    const item = items.find(candidate => candidate.key === key);

    if (item?.file && transactionId) {
      await uploadItem(key, item.file, transactionId);
    }
  };

  const dropItem = (key: string) => setItems(prev => prev.filter(item => item.key !== key));

  const deleteUploadedItem = async (key: string, fileId: string, targetTransactionId: string) => {
    patchItem(key, { status: 'removing' });

    try {
      await deleteAttachment(targetTransactionId, fileId);
      dropItem(key);
      await refreshAfterFileChange();
    } catch {
      patchItem(key, { status: 'uploaded' });
      alertError(t('attachments.errors.removeFailed'));
    }
  };

  const removeItem = async (key: string) => {
    const item = items.find(candidate => candidate.key === key);

    if (item?.fileId && transactionId) {
      await deleteUploadedItem(key, item.fileId, transactionId);

      return;
    }

    dropItem(key);
  };

  const uploadPending = async (newTransactionId: string) => {
    const pending = items.filter(item => item.status === 'pending' && item.file);
    const results = await Promise.all(
      pending.map(item => uploadItem(item.key, item.file as File, newTransactionId))
    );

    return results.filter(succeeded => !succeeded).length;
  };

  return {
    items,
    canAddMore: items.length < ATTACHMENT_MAX_PER_TRANSACTION,
    isBusy:
      preparingCount > 0 ||
      items.some(item => item.status === 'uploading' || item.status === 'removing'),
    addFiles,
    removeItem,
    retryItem,
    uploadPending,
    clear: () => setItems([]),
  };
};
