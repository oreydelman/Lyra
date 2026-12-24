import dayjs from 'dayjs';

export type BalanceCheckStatus = 'never' | 'current' | 'due';

export const getBalanceCheckStatus = (lastVerifiedAt?: Date | string): BalanceCheckStatus => {
  if (!lastVerifiedAt) {
    return 'never';
  }

  const isFromEarlierMonth = dayjs(lastVerifiedAt).isBefore(dayjs().startOf('month'));

  return isFromEarlierMonth ? 'due' : 'current';
};
