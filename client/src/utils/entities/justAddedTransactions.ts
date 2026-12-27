import { ExpandedTransactionDto } from '@/types/Transaction';

const JUST_ADDED_FOR_MS = 3000;
const addedAt = new Map<string, number>();

export const markJustAdded = (transactionId: string) => {
  addedAt.set(transactionId, Date.now());
};

export const isJustAdded = ({
  _id,
  originalId,
}: Pick<ExpandedTransactionDto, '_id' | 'originalId'>) => {
  const time = addedAt.get(originalId ?? _id);

  return time !== undefined && Date.now() - time < JUST_ADDED_FOR_MS;
};
