import InvitationGuestSkeleton from '@/pages/Invitation/states/InvitationGuestSkeleton';
import InvitationMatchSkeleton from '@/pages/Invitation/states/InvitationMatchSkeleton';

const InvitationLoadingSkeleton = ({ isSignedIn }: { isSignedIn: boolean }) =>
  isSignedIn ? <InvitationMatchSkeleton /> : <InvitationGuestSkeleton />;

export default InvitationLoadingSkeleton;
