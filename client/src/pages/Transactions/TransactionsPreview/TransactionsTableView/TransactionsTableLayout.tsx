import { Table, TableContainer, TablePagination, TablePaginationProps } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { usePaginationLabel } from '@/hooks/common/usePaginationLabel';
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
  const getPageLabel = usePaginationLabel();

  return (
    <Column flex={1} minHeight={0} sx={{ overflow: 'hidden' }}>
      <TableContainer sx={{ flex: 1, minHeight: 0 }}>
        <Table stickyHeader aria-label={t('pageTitle')} sx={getTableStyle(isFillingHeight)}>
          <TransactionTableHeaders hasMultipleAccounts={hasMultipleAccounts} />
          {children}
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        rowsPerPageOptions={PAGE_SIZES}
        labelRowsPerPage={t('table.rowsPerPage')}
        getItemAriaLabel={getPageLabel}
        {...pagination}
      />
    </Column>
  );
};

export default TransactionsTableLayout;
