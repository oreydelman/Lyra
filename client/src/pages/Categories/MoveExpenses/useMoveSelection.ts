import { MAX_EXPENSES_PER_MOVE } from '@lyra/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMoveExpenses } from '@/hooks/entities/useCategoryChanges';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryErrorAlert } from '@/pages/Categories/useCategoryErrorAlert';
import { CategoryDto } from '@/types/Category';

export interface LastMove {
  transactionIds: string[];
  toCategoryId: string;
  message: string;
}

const splitIntoRequests = (ids: string[]) =>
  Array.from({ length: Math.ceil(ids.length / MAX_EXPENSES_PER_MOVE) }, (_, index) =>
    ids.slice(index * MAX_EXPENSES_PER_MOVE, (index + 1) * MAX_EXPENSES_PER_MOVE)
  );

export const useMoveSelection = (fromCategoryId: string) => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const alertCategoryError = useCategoryErrorAlert();
  const { mutateAsync: moveExpenses, isPending } = useMoveExpenses();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastMove, setLastMove] = useState<LastMove>();

  const toggle = (id: string) =>
    setSelectedIds(previous => {
      const next = new Set(previous);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    });

  const send = async (transactionIds: string[], categoryId: string, toCategoryId: string) => {
    for (const ids of splitIntoRequests(transactionIds)) {
      await moveExpenses({ categoryId, toCategoryId, transactionIds: ids });
    }
  };

  const moveTo = async (target: CategoryDto) => {
    const transactionIds = [...selectedIds];

    try {
      await send(transactionIds, fromCategoryId, target._id);
      setSelectedIds(new Set());
      setLastMove({
        transactionIds,
        toCategoryId: target._id,
        message: t('moveExpenses.moved', {
          count: transactionIds.length,
          name: getCategoryName(target),
        }),
      });
    } catch (error) {
      alertCategoryError(error);
    }
  };

  const undoLastMove = async () => {
    if (!lastMove) {
      return;
    }

    setLastMove(undefined);

    try {
      await send(lastMove.transactionIds, lastMove.toCategoryId, fromCategoryId);
    } catch (error) {
      alertCategoryError(error);
    }
  };

  return {
    selectedIds,
    toggle,
    selectAll: (ids: string[]) => setSelectedIds(new Set(ids)),
    clear: () => setSelectedIds(new Set()),
    moveTo,
    isMoving: isPending,
    lastMove,
    undoLastMove,
    forgetLastMove: () => setLastMove(undefined),
  };
};
