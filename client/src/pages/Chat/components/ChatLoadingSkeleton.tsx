import { Box, Paper, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import ChatAssistantAvatar from '@/pages/Chat/components/ChatAssistantAvatar';
import ChatMessageLayout from '@/pages/Chat/components/ChatMessageBubble/ChatMessageLayout';
import { getChatBubbleStyle, getTypingDotStyle } from '@/pages/Chat/components/styles';

const DOT_COUNT = 3;

const ChatLoadingSkeleton = () => (
  <ChatMessageLayout
    isUser={false}
    avatar={<ChatAssistantAvatar />}
    messageBubble={
      <Paper elevation={0} sx={getChatBubbleStyle(false)}>
        {/* As tall as one line of an answer. */}
        <Typography variant="body1" component="div" sx={{ lineHeight: 1.6 }}>
          <Row spacing={0.5} alignItems="center" sx={{ height: '1lh' }}>
            {Array.from({ length: DOT_COUNT }, (_, position) => (
              <Box key={position} sx={getTypingDotStyle(position)} />
            ))}
          </Row>
        </Typography>
      </Paper>
    }
    modelBadge={null}
  />
);

export default ChatLoadingSkeleton;
