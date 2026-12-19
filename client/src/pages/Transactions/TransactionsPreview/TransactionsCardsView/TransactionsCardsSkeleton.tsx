import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import {
  CARD_HEIGHT,
  getDayCardStyle,
} from '@/pages/Transactions/TransactionsPreview/TransactionsCardsView/styles';

const SKELETON_ROWS_PER_DAY = [1, 2, 3];

const TransactionsCardsSkeleton = () => (
  <Column overflow="hidden">
    {SKELETON_ROWS_PER_DAY.map(rowCount => (
      <Column key={rowCount}>
        <Skeleton variant="text" width={90} sx={{ mx: 1, mt: 1.5, mb: 0.75 }} />
        <Column sx={getDayCardStyle()}>
          {Array.from({ length: rowCount }).map((_, index) => (
            <Row key={index} alignItems="center" sx={{ height: CARD_HEIGHT, px: 1.5, gap: 1.5 }}>
              <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
              <Column flex={1}>
                <Skeleton variant="text" width="45%" />
                <Skeleton variant="text" width="30%" />
              </Column>
              <Skeleton variant="text" width={56} />
            </Row>
          ))}
        </Column>
      </Column>
    ))}
  </Column>
);

export default TransactionsCardsSkeleton;
