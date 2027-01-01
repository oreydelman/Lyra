import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { IconButton, Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryPill from '@/components/features/categories/CategoryPill';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionIconSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionIconSkeleton';
import { CATEGORY_CELL_PILL } from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/styles';
import TransactionRowLayout, {
  ROW_AMOUNT_TEXT,
} from '@/pages/Transactions/TransactionsPreview/TransactionsTableView/TransactionRowLayout';
import { TransactionListColumns } from '@/pages/Transactions/useTransactionListColumns';

interface TransactionRowSkeletonProps {
  columns: TransactionListColumns;
}

const TransactionRowSkeleton = ({ columns }: TransactionRowSkeletonProps) => {
  const { t } = useTranslation('transactions');

  return (
    <TransactionRowLayout
      details={
        <ListRowSkeleton
          {...TRANSACTION_ROW}
          icon={<TransactionIconSkeleton />}
          titleWidth={96}
          subtitleWidth={columns.hasMultiplePaymentMethods ? 72 : undefined}
        />
      }
      amount={<SkeletonText {...ROW_AMOUNT_TEXT} width={56} />}
      category={
        <Skeleton variant="rounded" sx={{ borderRadius: 999 }}>
          <CategoryPill {...CATEGORY_CELL_PILL} name={t('table.category')} />
        </Skeleton>
      }
      hasAccountColumn={columns.hasMultipleAccounts}
      account={<SkeletonText variant="body2" width={72} />}
      actions={
        <Row alignItems="center" justifyContent="flex-end">
          <IconButton disabled>
            <MoreHorizIcon fontSize="small" />
          </IconButton>
        </Row>
      }
    />
  );
};

export default TransactionRowSkeleton;
