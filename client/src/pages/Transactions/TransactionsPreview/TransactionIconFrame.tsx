import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getIconFrameStyle } from '@/pages/Transactions/TransactionsPreview/styles';

interface TransactionIconFrameProps {
  children: ReactNode;
  // For something that hasn't happened yet.
  isGhost?: boolean;
}

const TransactionIconFrame = ({ children, isGhost = false }: TransactionIconFrameProps) => (
  <Column
    alignItems="center"
    justifyContent="center"
    sx={getIconFrameStyle(isGhost)}
  >
    {children}
  </Column>
);

export default TransactionIconFrame;
