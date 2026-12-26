import { keyframes, SxProps, Theme } from '@mui/material';

const dotPulse = keyframes`
  0% { opacity: 0.3; }
  50% { opacity: 1; }
  100% { opacity: 0.3; }
`;

export const getChatAvatarSize = () => ({
  width: { xs: 32, sm: 40 },
  height: { xs: 32, sm: 40 },
});

export const getChatBubbleStyle = (isUser: boolean): SxProps<Theme> => ({
  px: 2,
  py: 1.5,
  width: '100%',
  maxWidth: { xs: '100%', sm: '60%' },
  borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
  backgroundColor: isUser ? 'primary.main' : 'background.paper',
  color: isUser ? 'primary.contrastText' : 'text.primary',
  border: isUser ? 'none' : '1px solid',
  borderColor: 'divider',
});

export const getTypingDotStyle = (position: number): SxProps<Theme> => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  bgcolor: 'grey.400',
  animation: `${dotPulse} 1.2s infinite`,
  animationDelay: `${position * 0.2}s`,
});
