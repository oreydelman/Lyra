import { Skeleton } from '@mui/material';
import { Avatar } from '@oreydelman/myui/ui';

import TileMenuButton from '@/components/shared/management/TileMenuButton';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import AccountsGrid from '@/pages/Accounts/components/AccountsGrid';
import AccountTileLayout, {
  ACCOUNT_BALANCE_TEXT,
} from '@/pages/Accounts/components/AccountTileLayout';

const TILE_COUNT = 2;

const AccountsSkeleton = () => (
  <AccountsGrid>
    {Array.from({ length: TILE_COUNT }, (_, index) => (
      <AccountTileLayout
        key={index}
        avatar={
          <Skeleton variant="circular" sx={{ flexShrink: 0 }}>
            <Avatar size="small" />
          </Skeleton>
        }
        institution={<Skeleton width="60%" />}
        menu={<TileMenuButton />}
        name={<Skeleton width={72} />}
        balance={<SkeletonText {...ACCOUNT_BALANCE_TEXT} width={80} />}
        checkpointDate={<Skeleton width={40} />}
      />
    ))}
  </AccountsGrid>
);

export default AccountsSkeleton;
