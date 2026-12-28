import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { AdminUserDto } from '@/types/Admin';

import PremiumLabel from './PremiumLabel';
import { USER_IDENTITY_ROW } from './styles';
import UserAvatar from './UserAvatar';

interface UserIdentityProps {
  user: AdminUserDto;
}

const UserIdentity = ({ user }: UserIdentityProps) => (
  <ListRowLayout
    {...USER_IDENTITY_ROW}
    icon={<UserAvatar name={user.name} picture={user.picture} />}
    title={user.name}
    badge={user.isPremium && <PremiumLabel />}
    subtitle={user.email}
  />
);

export default UserIdentity;
