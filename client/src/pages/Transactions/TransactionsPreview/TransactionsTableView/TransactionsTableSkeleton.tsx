import { Skeleton, Table, TableBody, TableCell, TableContainer, TableRow } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import { getTableStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionTableHeaders from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionTableHeaders';

interface TransactionsTableSkeletonProps {
  hasMultipleAccounts: boolean;
}

const SKELETON_ROWS = 8;

const TransactionsTableSkeleton = ({ hasMultipleAccounts }: TransactionsTableSkeletonProps) => (
  <Column height="100%" minHeight={0}>
    <TableContainer sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <Table stickyHeader sx={getTableStyle(false)}>
        <TransactionTableHeaders hasMultipleAccounts={hasMultipleAccounts} />
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
            <TableRow key={index}>
              <TableCell>
                <Row alignItems="center" spacing={1.5}>
                  <Skeleton variant="rounded" width={40} height={40} />
                  <Column width="40%">
                    <Skeleton variant="text" />
                    <Skeleton variant="text" width="60%" />
                  </Column>
                </Row>
              </TableCell>
              <TableCell>
                <Skeleton variant="text" width={70} />
              </TableCell>
              <TableCell>
                <Skeleton variant="text" width="60%" />
              </TableCell>
              {hasMultipleAccounts && (
                <TableCell>
                  <Skeleton variant="text" width="60%" />
                </TableCell>
              )}
              <TableCell />
              <TableCell>
                <Row justifyContent="flex-end">
                  <Skeleton variant="circular" width={32} height={32} />
                </Row>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Column>
);

export default TransactionsTableSkeleton;
