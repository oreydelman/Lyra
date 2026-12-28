import { Skeleton, TableContainer } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TableLayout from '@/components/shared/ui/TableLayout';

import { getRetentionColumns } from './retentionColumns';

const ROW_COUNT = 5;
const rate = <Skeleton width={32} sx={{ mx: 'auto' }} />;

const RetentionTableSkeleton = () => {
  const { t } = useTranslation('admin');

  return (
    <TableContainer>
      <TableLayout
        size="small"
        columns={getRetentionColumns(t)}
        rows={Array.from({ length: ROW_COUNT }, (_, index) => ({
          id: String(index),
          cells: {
            week: <Skeleton width={96} />,
            signups: rate,
            d1: rate,
            d7: rate,
            activated: rate,
          },
        }))}
      />
    </TableContainer>
  );
};

export default RetentionTableSkeleton;
