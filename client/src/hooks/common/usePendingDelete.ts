import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { removeTransactionFromCache } from '@/hooks/common/transactionCacheSnapshot';
import { DeleteRequest, PendingDelete, useDeleteSender } from '@/hooks/common/useDeleteSender';
import { ExpandedTransactionDto } from '@/types/Transaction';

const UNDO_DURATION = 5000;

export const usePendingDelete = () => {
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<PendingDelete | null>(null);
  const { sendDelete, refreshWhenAllSent } = useDeleteSender(pendingRef);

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
      sendDelete(pending);
    }
  }, [sendDelete, takePending]);

  const triggerDelete = useCallback(
    (transaction: ExpandedTransactionDto, request: DeleteRequest) => {
      // Taking the previous delete and registering the new one must happen with no await between.
      const previous = takePending();
      const transactionId = transaction.originalId ?? transaction._id;
      const pending: PendingDelete = {
        transactionId,
        request,
        restoreCache: removeTransactionFromCache(queryClient, transactionId),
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
    takePending()?.restoreCache();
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

    window.addEventListener('beforeunload', flushOnUnload);

    return () => {
      window.removeEventListener('beforeunload', flushOnUnload);
      const pending = takePending();

      if (pending) {
        sendDelete(pending);
      }
    };
  }, [sendDelete, takePending]);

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
