import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import {
  getSecondaryLineStyle,
  getSecondaryPrimaryStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransferRoute from '@/pages/Transactions/TransactionsPreview/TransferRoute';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';
import { useTransactionRow } from '@/pages/Transactions/useTransactionRow';

interface TransactionSecondaryLineProps {
  row: ReturnType<typeof useTransactionRow>;
  columns: TransactionListColumns;
}

const getDetailParts = (
  row: TransactionSecondaryLineProps['row'],
  columns: TransactionListColumns
) => {
  const accountName = columns.hasMultipleAccounts && !row.isTransfer ? row.accountName : '';

  return [accountName, row.paymentMethodName].filter(Boolean);
};

const TransactionSecondaryLine = ({ row, columns }: TransactionSecondaryLineProps) => {
  const { isDetailsShown } = useTransactionPageData();
  const detailParts = isDetailsShown && columns.canShowDetails ? getDetailParts(row, columns) : [];

  return (
    <Row sx={getSecondaryLineStyle()}>
      {row.isTransfer ? (
        <TransferRoute from={row.fromAccountName} to={row.toAccountName} />
      ) : (
        <Typography variant="caption" color="text.secondary" noWrap sx={getSecondaryPrimaryStyle()}>
          {row.categoryName}
        </Typography>
      )}
      {detailParts.map(part => (
        <Typography key={part} variant="caption" color="text.secondary" noWrap>
          · {part}
        </Typography>
      ))}
    </Row>
  );
};

export default TransactionSecondaryLine;
