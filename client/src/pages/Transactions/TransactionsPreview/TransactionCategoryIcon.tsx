import { ElementType } from 'react';

import TransactionIconFrame from '@/pages/Transactions/TransactionsPreview/TransactionIconFrame';

export const TRANSACTION_ICON_SIZE = 22;

interface TransactionCategoryIconProps {
  Icon: ElementType;
  color?: string;
}

const TransactionCategoryIcon = ({ Icon, color }: TransactionCategoryIconProps) => (
  <TransactionIconFrame>
    <Icon sx={{ color, fontSize: TRANSACTION_ICON_SIZE }} />
  </TransactionIconFrame>
);

export default TransactionCategoryIcon;
