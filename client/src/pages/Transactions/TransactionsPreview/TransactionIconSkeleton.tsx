import { Skeleton } from '@mui/material';

import { TRANSACTION_ICON_SIZE } from '@/pages/Transactions/TransactionsPreview/TransactionCategoryIcon';
import TransactionIconFrame from '@/pages/Transactions/TransactionsPreview/TransactionIconFrame';

const TransactionIconSkeleton = () => (
  <TransactionIconFrame>
    <Skeleton variant="circular" width={TRANSACTION_ICON_SIZE} height={TRANSACTION_ICON_SIZE} />
  </TransactionIconFrame>
);

export default TransactionIconSkeleton;
