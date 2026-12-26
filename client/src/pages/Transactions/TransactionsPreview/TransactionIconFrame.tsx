import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface TransactionIconFrameProps {
  children: ReactNode;
}

const TransactionIconFrame = ({ children }: TransactionIconFrameProps) => (
  <Column
    alignItems="center"
    justifyContent="center"
    sx={{ width: 40, height: 40, borderRadius: '10px', bgcolor: 'action.selected', flexShrink: 0 }}
  >
    {children}
  </Column>
);

export default TransactionIconFrame;
