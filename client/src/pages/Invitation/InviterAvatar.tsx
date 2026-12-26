import { Avatar } from '@mui/material';

import { INVITER_AVATAR_SIZE } from '@/pages/Invitation/styles';
import { getInitials } from '@/pages/Invitation/utils/nameUtils';

const LYRA_PURPLE = '#534AB7';

interface InviterAvatarProps {
  name: string;
  picture?: string;
  size?: number;
}

const InviterAvatar = ({ name, picture, size = INVITER_AVATAR_SIZE }: InviterAvatarProps) => (
  <Avatar
    src={picture}
    alt={name}
    sx={{
      width: size,
      height: size,
      backgroundColor: LYRA_PURPLE,
      color: '#ffffff',
      fontWeight: 600,
      fontSize: Math.round(size * 0.38),
    }}
  >
    {getInitials(name)}
  </Avatar>
);

export default InviterAvatar;
