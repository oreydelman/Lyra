import { Skeleton } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import HouseholdContextCard from '@/pages/Invitation/HouseholdContextCard';
import InvitationLandingShell from '@/pages/Invitation/InvitationLandingShell';
import InvitationPersonHeader from '@/pages/Invitation/InvitationPersonHeader';
import {
  getFooterStripStyle,
  INVITER_AVATAR_SIZE,
  SOCIAL_PROOF_AVATAR_SIZE,
} from '@/pages/Invitation/styles';

import InvitationMatchActions from './InvitationMatchActions';

const InvitationMatchSkeleton = () => (
  <InvitationLandingShell
    footer={
      <Row justifyContent="center" sx={getFooterStripStyle()}>
        <SkeletonText variant="caption" width={232} />
      </Row>
    }
  >
    <InvitationPersonHeader
      avatar={
        <Skeleton variant="circular" width={INVITER_AVATAR_SIZE} height={INVITER_AVATAR_SIZE} />
      }
      headline={<Skeleton width={168} />}
      household={<HouseholdContextCard name={<Skeleton width={128} />} />}
    />
    <InvitationMatchActions
      isDisabled
      socialProof={
        <Row spacing={1} alignItems="center" justifyContent="center">
          <Skeleton
            variant="circular"
            width={SOCIAL_PROOF_AVATAR_SIZE}
            height={SOCIAL_PROOF_AVATAR_SIZE}
          />
          <SkeletonText variant="caption" width={128} />
        </Row>
      }
    />
  </InvitationLandingShell>
);

export default InvitationMatchSkeleton;
