import { Box, Skeleton } from '@mui/material';
import { ReactNode } from 'react';

import EntityTile from '@/components/shared/management/EntityTile';
import TileMenuButton from '@/components/shared/management/TileMenuButton';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import CardStack from '@/pages/PaymentMethods/components/CardStack';
import LyraCardMark from '@/pages/PaymentMethods/components/LyraCardMark';
import PaymentMethodGroup from '@/pages/PaymentMethods/components/PaymentMethodGroup';
import {
  getBoardStyle,
  getMethodTileStyle,
  getPaymentCardsStackStyle,
  getRaisedBadgeSize,
  METHOD_ROW,
} from '@/pages/PaymentMethods/components/styles';
import { groupPaymentMethods } from '@/utils/entities/paymentMethod';

// One card and one bank method: what every new user starts with.
const LOADING_METHODS: Record<string, ReactNode> = {
  'paymentMethods:typeGroups.cards': (
    <CardStack
      items={[
        {
          id: 'loading',
          title: <Skeleton width={96} />,
          caption: <Skeleton width={120} />,
          tone: 'primary',
          action: <TileMenuButton />,
        },
      ]}
      mark={<LyraCardMark />}
      sx={getPaymentCardsStackStyle()}
    />
  ),
  'paymentMethods:typeGroups.banking': (
    <EntityTile sx={getMethodTileStyle()}>
      <ListRowSkeleton
        {...METHOD_ROW}
        icon={<Skeleton variant="rounded" sx={getRaisedBadgeSize()} />}
        titleWidth="60%"
        subtitleWidth="40%"
        endAction={<TileMenuButton />}
      />
    </EntityTile>
  ),
};

const PaymentMethodsSkeleton = () => (
  <Box sx={getBoardStyle()}>
    {groupPaymentMethods([]).map(({ group }) => (
      <PaymentMethodGroup key={group.labelKey} group={group}>
        {LOADING_METHODS[group.labelKey]}
      </PaymentMethodGroup>
    ))}
  </Box>
);

export default PaymentMethodsSkeleton;
