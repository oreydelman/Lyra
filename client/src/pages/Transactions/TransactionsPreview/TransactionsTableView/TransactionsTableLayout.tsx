import { Table, TableContainer, TablePagination, TablePaginationProps } from '@mui/material';
import { Column, getScrollbarStyle } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getTableStyle } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionTableHeaders from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionTableHeaders';

const PAGE_SIZES = [10, 20, 50];

interface TransactionsTableLayoutProps {
  hasMultipleAccounts: boolean;
  isFillingHeight?: boolean;
  pagination: Omit<TablePaginationProps, 'component'>;
  children: ReactNode;
}

const TransactionsTableLayout = ({
  hasMultipleAccounts,
  isFillingHeight = false,
  pagination,
  children,
}: TransactionsTableLayoutProps) => {
  const { t } = useTranslation('transactions');

  return (
    <Column flex={1} minHeight={0} sx={{ overflow: 'hidden' }}>
      <TableContainer sx={[{ flex: 1, minHeight: 0 }, getScrollbarStyle]}>
        <Table stickyHeader aria-label="transactions table" sx={getTableStyle(isFillingHeight)}>
          <TransactionTableHeaders hasMultipleAccounts={hasMultipleAccounts} />
          {children}
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        rowsPerPageOptions={PAGE_SIZES}
        labelRowsPerPage={t('table.rowsPerPage')}
        {...pagination}
      />
    </Column>
  );
};

export default TransactionsTableLayout;
