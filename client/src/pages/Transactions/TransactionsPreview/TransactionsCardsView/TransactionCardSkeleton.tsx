import { Box, Paper } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import { TRANSACTION_ROW } from '@/pages/Transactions/TransactionsPreview/styles';
import TransactionIconSkeleton from '@/pages/Transactions/TransactionsPreview/TransactionIconSkeleton';
import {
  CARD_HEIGHT,
  getCardStyle,
  getSecondaryLineStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';

const TransactionCardSkeleton = () => (
  // The class is the one the card style looks for to drop the last row's border.
  <Box className="swipeable-wrapper" sx={{ minHeight: CARD_HEIGHT }}>
    <Paper sx={getCardStyle(false, false, true)}>
      <ListRowSkeleton
        {...TRANSACTION_ROW}
        flex={1}
        minWidth={0}
        icon={<TransactionIconSkeleton />}
        titleWidth={96}
        valueWidth={52}
      >
        <Row sx={getSecondaryLineStyle()}>
          <SkeletonText variant="caption" width={64} />
        </Row>
      </ListRowSkeleton>
    </Paper>
  </Box>
);

export default TransactionCardSkeleton;
