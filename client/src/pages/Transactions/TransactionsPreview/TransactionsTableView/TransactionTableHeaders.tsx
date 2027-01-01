import { TableCell, TableHead, TableRow } from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  COLUMN_WIDTHS,
  getAccountColumnWidth,
  getAmountColumnWidth,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';

interface TransactionTableHeadersProps {
  hasMultipleAccounts: boolean;
}

const TransactionTableHeaders = ({ hasMultipleAccounts }: TransactionTableHeadersProps) => {
  const { t, i18n } = useTranslation('transactions');

  return (
    <TableHead>
      <TableRow>
        <TableCell sx={{ width: COLUMN_WIDTHS.transaction }}>{t('table.transaction')}</TableCell>
        <TableCell sx={{ width: getAmountColumnWidth(i18n.language) }}>
          {t('table.amount')}
        </TableCell>
        <TableCell sx={{ width: COLUMN_WIDTHS.category }}>{t('table.category')}</TableCell>
        {hasMultipleAccounts && (
          <TableCell sx={{ width: getAccountColumnWidth(i18n.language) }}>
            {t('table.account')}
          </TableCell>
        )}
        <TableCell aria-label={t('table.note')} />
        <TableCell sx={{ width: COLUMN_WIDTHS.actions }} aria-label={t('table.actions')} />
      </TableRow>
    </TableHead>
  );
};

export default TransactionTableHeaders;
