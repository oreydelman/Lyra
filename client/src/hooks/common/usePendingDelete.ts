import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { registerPendingDeleteFlusher } from '@/hooks/common/pendingDeleteRegistry';
import { markTransactionPendingDelete } from '@/hooks/common/transactionCacheSnapshot';
import { DeleteRequest, PendingDelete, useDeleteSender } from '@/hooks/common/useDeleteSender';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { markJustAdded } from '@/utils/entities/justAddedTransactions';

const UNDO_DURATION = 5000;

export const usePendingDelete = () => {
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<PendingDelete | null>(null);
  const { sendDelete, refreshWhenAllSent, waitForSent } = useDeleteSender(pendingRef);

  const takePending = useCallback(() => {
    const pending = pendingRef.current;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    pendingRef.current = null;

    return pending;
  }, []);

  const commitPendingDelete = useCallback(() => {
    const pending = takePending();
    setPendingDelete(null);

    if (pending) {
      void sendDelete(pending);
    }
  }, [sendDelete, takePending]);

  useEffect(
    () =>
      registerPendingDeleteFlusher(async () => {
        commitPendingDelete();
        await waitForSent();
      }),
    [commitPendingDelete, waitForSent]
  );

  const triggerDelete = useCallback(
    (transaction: ExpandedTransactionDto, request: DeleteRequest) => {
      // Taking the previous delete and registering the new one must happen with no await between.
      const previous = takePending();
      const transactionId = transaction.originalId ?? transaction._id;
      const pending: PendingDelete = {
        transactionId,
        transaction,
        request,
        restoreCache: markTransactionPendingDelete(queryClient, transactionId),
      };

      pendingRef.current = pending;
      setPendingDelete(pending);
      timeoutRef.current = setTimeout(commitPendingDelete, UNDO_DURATION);

      if (previous) {
        sendDelete(previous);
      }
    },
    [commitPendingDelete, queryClient, sendDelete, takePending]
  );

  const undoDelete = useCallback(() => {
    const pending = takePending();

    if (pending) {
      markJustAdded(pending.transactionId);
      pending.restoreCache();
    }

    setPendingDelete(null);
    void refreshWhenAllSent();
  }, [refreshWhenAllSent, takePending]);

  useEffect(() => {
    const flushOnUnload = () => {
      const pending = pendingRef.current;

      if (pending) {
        sendOnUnload(pending.request);
        pendingRef.current = null;
      }
    };

    // A phone often hides the app without ever closing the page, so hiding must send the delete too.
    const flushWhenHidden = () => {
      const pending = document.visibilityState === 'hidden' ? takePending() : null;

      if (pending) {
        setPendingDelete(null);
        void sendOnUnload(pending.request).finally(refreshWhenAllSent);
      }
    };

    window.addEventListener('beforeunload', flushOnUnload);
    window.addEventListener('pagehide', flushOnUnload);
    document.addEventListener('visibilitychange', flushWhenHidden);

    return () => {
      window.removeEventListener('beforeunload', flushOnUnload);
      window.removeEventListener('pagehide', flushOnUnload);
      document.removeEventListener('visibilitychange', flushWhenHidden);
      const pending = takePending();

      if (pending) {
        sendDelete(pending);
      }
    };
  }, [refreshWhenAllSent, sendDelete, takePending]);

  return { pendingDelete, triggerDelete, undoDelete, onExpire: commitPendingDelete };
};

// The page is closing, so only a keepalive request can still reach the server.
const sendOnUnload = ({ method, url, data }: DeleteRequest) =>
  fetch(`${import.meta.env.VITE_API_URL}${url}`, {
    method,
    body: data && JSON.stringify(data),
    keepalive: true,
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
      'Content-Type': 'application/json',
    },
  });
