import { Paper, TableContainer } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TableLayout, { TableColumn, TableLayoutRow } from '@/components/shared/ui/TableLayout';

type ReviewColumnKey = 'date' | 'name' | 'amount' | 'category' | 'applyToFuture';

const REVIEW_COLUMNS: Omit<TableColumn<ReviewColumnKey>, 'label'>[] = [
  {
    key: 'date',
    textProps: { variant: 'body2', color: 'text.secondary', sx: { whiteSpace: 'nowrap' } },
  },
  { key: 'name', minWidth: 200 },
  { key: 'amount', align: 'center' },
  { key: 'category', minWidth: 220 },
  { key: 'applyToFuture', align: 'center' },
];

const ReviewTable = ({ rows }: { rows: TableLayoutRow<ReviewColumnKey>[] }) => {
  const { t } = useTranslation('transactions');

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <TableLayout
        columns={REVIEW_COLUMNS.map(column => ({
          ...column,
          label: t(`review.columns.${column.key}`),
        }))}
        rows={rows}
      />
    </TableContainer>
  );
};

export default ReviewTable;
