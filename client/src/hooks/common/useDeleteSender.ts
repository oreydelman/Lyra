import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { RefObject, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { markTransactionPendingDelete } from '@/hooks/common/transactionCacheSnapshot';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { ExpandedTransactionDto } from '@/types/Transaction';

// Plain data rather than a callback, so a closing page can send the very same request.
export interface DeleteRequest {
  method: 'DELETE' | 'POST';
  url: string;
  data?: Record<string, unknown>;
}

export interface PendingDelete {
  transactionId: string;
  transaction: ExpandedTransactionDto;
  request: DeleteRequest;
  restoreCache: () => void;
}

export const useDeleteSender = (pendingRef: RefObject<PendingDelete | null>) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation('transactions');
  const { alertError } = useSnackbar();
  const sendingCountRef = useRef(0);
  // Deleted rows the cached lists have not been refetched without yet.
  const hiddenIdsRef = useRef(new Set<string>());
  const inFlightRef = useRef(new Set<Promise<void>>());

  // The server still holds every unsent delete, so refetching now would bring those rows back.
  const refreshWhenAllSent = useCallback(async () => {
    if (pendingRef.current || sendingCountRef.current > 0) {
      return;
    }

    const refreshedIds = [...hiddenIdsRef.current];
    await invalidateAfterDelete(queryClient);
    refreshedIds.forEach(id => hiddenIdsRef.current.delete(id));
  }, [pendingRef, queryClient]);

  const restoreFailedDelete = (failed: PendingDelete) => {
    failed.restoreCache();

    // The restored snapshot predates the newer deletes, so their rows need hiding again.
    hiddenIdsRef.current.delete(failed.transactionId);
    const stillDeletedIds = [...hiddenIdsRef.current, pendingRef.current?.transactionId];
    stillDeletedIds.forEach(id => id && markTransactionPendingDelete(queryClient, id));

    alertError(t('messages.deleteError'));
  };

  const deleteAndRefresh = async (pending: PendingDelete) => {
    sendingCountRef.current += 1;
    hiddenIdsRef.current.add(pending.transactionId);

    const isDeleted = await api.request(pending.request).then(
      () => true,
      () => false
    );
    sendingCountRef.current -= 1;

    if (!isDeleted) {
      restoreFailedDelete(pending);
    }

    await refreshWhenAllSent();
  };

  const sendDelete = (pending: PendingDelete) => {
    const sending = deleteAndRefresh(pending).finally(() => inFlightRef.current.delete(sending));

    inFlightRef.current.add(sending);

    return sending;
  };

  // Stable identity, so an effect can send on unmount without re-running on every render.
  const sendDeleteRef = useRef(sendDelete);

  useEffect(() => {
    sendDeleteRef.current = sendDelete;
  });

  const sendLatestDelete = useCallback(
    (pending: PendingDelete) => sendDeleteRef.current(pending),
    []
  );

  const waitForSent = useCallback(
    async () => void (await Promise.all([...inFlightRef.current])),
    []
  );

  return { sendDelete: sendLatestDelete, refreshWhenAllSent, waitForSent };
};

const invalidateAfterDelete = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.allTransactions() }),
    queryClient.invalidateQueries({ queryKey: ['transactionSummary'] }),
    queryClient.invalidateQueries({ queryKey: queryKeys.quickChips() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.categories() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.accounts() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.allGoals() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.storageUsage() }),
  ]);
