import { SxProps, TableCell, TableRow, Theme } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

export const ROW_AMOUNT_TEXT = { variant: 'body1', fontWeight: 700 } as const;

interface TransactionRowLayoutProps {
  details: ReactNode;
  amount: ReactNode;
  approval?: ReactNode;
  category: ReactNode;
  hasAccountColumn: boolean;
  account?: ReactNode;
  note?: ReactNode;
  actions: ReactNode;
  sx?: SxProps<Theme>;
  onClick?: () => void;
}

const TransactionRowLayout = ({
  details,
  amount,
  approval,
  category,
  hasAccountColumn,
  account,
  note,
  actions,
  sx,
  onClick,
}: TransactionRowLayoutProps) => (
  <TableRow onClick={onClick} sx={sx}>
    <TableCell>{details}</TableCell>
    <TableCell>
      <Column alignItems="flex-start" spacing={0.5}>
        {amount}
        {approval}
      </Column>
    </TableCell>
    <TableCell>{category}</TableCell>
    {hasAccountColumn && <TableCell>{account}</TableCell>}
    <TableCell>{note}</TableCell>
    <TableCell>{actions}</TableCell>
  </TableRow>
);

export default TransactionRowLayout;
