import { Column } from '@oreydelman/myui/layout';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import { DAY_HEADER_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import {
  getDayCardStyle,
  getDayHeaderStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';
import TransactionCardSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/TransactionCardSkeleton';

const SKELETON_ROWS_PER_DAY = [1, 2, 1, 1, 2, 1];

const TransactionsCardsSkeleton = () => (
  <>
    {SKELETON_ROWS_PER_DAY.map((rowCount, day) => (
      <Column key={day} sx={{ flexShrink: 0 }}>
        <ListRowSkeleton {...DAY_HEADER_ROW} titleWidth={72} sx={getDayHeaderStyle()} />
        <Column sx={getDayCardStyle()}>
          {Array.from({ length: rowCount }, (_, index) => (
            <TransactionCardSkeleton key={index} />
          ))}
        </Column>
      </Column>
    ))}
  </>
);

export default TransactionsCardsSkeleton;
