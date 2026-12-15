import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { removeTransactionFromCache } from '@/hooks/common/transactionCacheSnapshot';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { ExpandedTransactionDto } from '@/types/Transaction';

interface PendingDelete {
  transactionId: string;
  executeDelete: () => Promise<void>;
  restoreCache: () => void;
  deleteUrl: string;
}

const UNDO_DURATION = 5000;

export const usePendingDelete = () => {
  const queryClient = useQueryClient();
  const { alertError } = useSnackbar();
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<PendingDelete | null>(null);

  const takePending = useCallback(() => {
    const pending = pendingRef.current;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    pendingRef.current = null;

    return pending;
  }, []);

  const commitPendingDelete = useCallback(async () => {
    const pending = takePending();
    setPendingDelete(null);

    if (!pending) {
      return true;
    }

    try {
      await pending.executeDelete();
      await invalidateAfterDelete(queryClient);

      return true;
    } catch {
      pending.restoreCache();

      return false;
    }
  }, [queryClient, takePending]);

  const triggerDelete = useCallback(
    async (transaction: ExpandedTransactionDto, deleteAction: () => Promise<void>) => {
      const isPreviousDeleted = await commitPendingDelete();

      if (!isPreviousDeleted) {
        alertError('');
      }

      const transactionId = transaction.originalId ?? transaction._id;
      const pending: PendingDelete = {
        transactionId,
        executeDelete: deleteAction,
        restoreCache: removeTransactionFromCache(queryClient, transactionId),
        deleteUrl: `${import.meta.env.VITE_API_URL}${API_ROUTES.TRANSACTIONS}/${transactionId}`,
      };

      pendingRef.current = pending;
      setPendingDelete(pending);

      timeoutRef.current = setTimeout(() => {
        if (pendingRef.current?.transactionId === transactionId) {
          void commitPendingDelete();
        }
      }, UNDO_DURATION);
    },
    [commitPendingDelete, queryClient, alertError]
  );

  const undoDelete = useCallback(() => {
    takePending()?.restoreCache();
    setPendingDelete(null);
  }, [takePending]);

  const onExpire = useCallback(async () => {
    await commitPendingDelete();
  }, [commitPendingDelete]);

  useEffect(() => {
    const flushOnUnload = () => {
      const pending = pendingRef.current;

      if (pending) {
        sendDeleteOnUnload(pending.deleteUrl);
        pendingRef.current = null;
      }
    };

    window.addEventListener('beforeunload', flushOnUnload);

    return () => {
      window.removeEventListener('beforeunload', flushOnUnload);
      void takePending()
        ?.executeDelete()
        .then(() => invalidateAfterDelete(queryClient));
    };
  }, [queryClient, takePending]);

  return { pendingDelete, triggerDelete, undoDelete, onExpire };
};

const invalidateAfterDelete = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.allTransactions() }),
    queryClient.invalidateQueries({ queryKey: ['transactionSummary'] }),
    queryClient.invalidateQueries({ queryKey: queryKeys.quickChips() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.categories() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts() }),
  ]);

// The page is closing, so only a keepalive request can still reach the server.
const sendDeleteOnUnload = (deleteUrl: string) =>
  fetch(deleteUrl, {
    method: 'DELETE',
    keepalive: true,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'application/json',
    },
  });
