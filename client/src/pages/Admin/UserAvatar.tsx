import { Avatar } from '@mui/material';

import { LAZY_AVATAR_SLOT_PROPS } from './avatarImageProps';
import { ACTIVITY_AVATAR_SIZE } from './styles';
import { getInitials } from './userDisplay';

interface UserAvatarProps {
  name: string;
  picture?: string;
  size?: number;
}

// Not MyUI: its Avatar has no 32px size and tints the initials, and the activity list keeps its look.
const UserAvatar = ({ name, picture, size = ACTIVITY_AVATAR_SIZE }: UserAvatarProps) => (
  <Avatar
    src={picture || undefined}
    slotProps={LAZY_AVATAR_SLOT_PROPS}
    sx={{
      width: size,
      height: size,
      fontSize: 13,
      fontWeight: 600,
      bgcolor: 'primary.main',
      color: 'primary.contrastText',
    }}
  >
    {getInitials(name)}
  </Avatar>
);

export default UserAvatar;
