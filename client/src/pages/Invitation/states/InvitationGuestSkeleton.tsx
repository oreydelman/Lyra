import { Skeleton } from '@mui/material';
import { Avatar } from '@oreydelman/myui/ui';

import HouseholdContextCard from '@/pages/Invitation/HouseholdContextCard';

import InvitationGuestLayout from './InvitationGuestLayout';

const InvitationGuestSkeleton = () => (
  <InvitationGuestLayout
    avatar={
      <Skeleton variant="circular">
        <Avatar size="large" />
      </Skeleton>
    }
    headline={<Skeleton component="span" width={208} sx={{ mx: 'auto' }} />}
    household={<HouseholdContextCard name={<Skeleton width={128} />} />}
    footer={<Skeleton width={232} />}
  />
);

export default InvitationGuestSkeleton;
