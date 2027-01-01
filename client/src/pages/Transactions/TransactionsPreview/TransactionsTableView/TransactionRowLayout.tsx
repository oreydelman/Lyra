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
  // For a row without an account or a note, whose actions need their room.
  hasWideActions?: boolean;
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
  hasWideActions = false,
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
    {hasWideActions ? (
      <TableCell colSpan={hasAccountColumn ? 3 : 2}>{actions}</TableCell>
    ) : (
      <>
        {hasAccountColumn && <TableCell>{account}</TableCell>}
        <TableCell>{note}</TableCell>
        <TableCell>{actions}</TableCell>
      </>
    )}
  </TableRow>
);

export default TransactionRowLayout;
