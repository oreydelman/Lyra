import SmartToyIcon from '@mui/icons-material/SmartToy';
import { Avatar } from '@mui/material';

import { getChatAvatarSize } from '@/pages/Chat/components/styles';

const ChatAssistantAvatar = () => (
  <Avatar sx={{ ...getChatAvatarSize(), bgcolor: 'primary.main', flexShrink: 0 }}>
    <SmartToyIcon sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }} />
  </Avatar>
);

export default ChatAssistantAvatar;
