import { Skeleton, TableBody, TableCell, TableRow } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { Fragment } from 'react';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import { DAY_HEADER_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import { countTableColumns } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/countTableColumns';
import { getDayCellStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionRowSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionRowSkeleton';
import TransactionsTableLayout from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionsTableLayout';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';

interface TransactionsTableSkeletonProps {
  columns: TransactionListColumns;
  pageSize: number;
}

const SKELETON_ROWS_PER_DAY = [1, 1, 2, 1, 1, 2, 1];

const noop = () => undefined;

const TransactionsTableSkeleton = ({ columns, pageSize }: TransactionsTableSkeletonProps) => (
  <Column spacing={2} flex={1} minHeight={0}>
    <TransactionsTableLayout
      hasMultipleAccounts={columns.hasMultipleAccounts}
      pagination={{
        count: 0,
        page: 0,
        rowsPerPage: pageSize,
        onPageChange: noop,
        disabled: true,
        labelDisplayedRows: () => <Skeleton width={80} />,
      }}
    >
      <TableBody>
        {SKELETON_ROWS_PER_DAY.map((rowCount, day) => (
          <Fragment key={day}>
            <TableRow>
              <TableCell colSpan={countTableColumns(columns)} sx={getDayCellStyle()}>
                <ListRowSkeleton {...DAY_HEADER_ROW} titleWidth={72} valueWidth={40} />
              </TableCell>
            </TableRow>
            {Array.from({ length: rowCount }, (_, index) => (
              <TransactionRowSkeleton key={index} columns={columns} />
            ))}
          </Fragment>
        ))}
      </TableBody>
    </TransactionsTableLayout>
  </Column>
);

export default TransactionsTableSkeleton;
