import { Dayjs } from 'dayjs';

export const buildTransactionsDrilldownUrl = (categoryId: string, month: Dayjs): string => {
  const monthParam = month.format('YYYY-MM');

  return `/transactions?categoryIds=${encodeURIComponent(categoryId)}&month=${monthParam}`;
};

// `month` is a budget month (YYYY-MM), so it covers exactly the purchases of one bill.
export const buildCardPurchasesUrl = (paymentMethodId: string, month: string): string =>
  `/transactions?paymentMethodIds=${encodeURIComponent(paymentMethodId)}&month=${month}`;
