import { ElementType } from 'react';

import TransactionIconFrame from '@/pages/Transactions/TransactionsPreview/TransactionIconFrame';

export const TRANSACTION_ICON_SIZE = 22;

interface TransactionCategoryIconProps {
  Icon: ElementType;
  color?: string;
  isGhost?: boolean;
}

const TransactionCategoryIcon = ({ Icon, color, isGhost }: TransactionCategoryIconProps) => (
  <TransactionIconFrame isGhost={isGhost}>
    <Icon sx={{ color, fontSize: TRANSACTION_ICON_SIZE }} />
  </TransactionIconFrame>
);

export default TransactionCategoryIcon;
