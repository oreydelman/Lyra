import { Box, useTheme } from '@mui/material';

import { splitMessage } from '@/components/shared/feedback/RingToast/splitMessage';
import { getArcStyle, getToneColor } from '@/components/shared/feedback/RingToast/styles';
import ToastCard from '@/components/shared/feedback/RingToast/ToastCard';
import ToastGlyph from '@/components/shared/feedback/RingToast/ToastGlyph';
import ToastMark from '@/components/shared/feedback/RingToast/ToastMark';
import ToastRing, { TOAST_CIRCLE } from '@/components/shared/feedback/RingToast/ToastRing';
import { MessageContent, ToastTone } from '@/components/shared/feedback/RingToast/types';

const CLOSED = 100;
const BROKEN = 66;

// A ring that stays open says that something did not finish.
const ARC_LENGTHS: Record<ToastTone, number> = {
  success: CLOSED,
  info: CLOSED,
  limit: CLOSED,
  warning: BROKEN,
  error: BROKEN,
};

const MessageToast = ({ tone, message, icon, color, detail }: MessageContent) => {
  const theme = useTheme();
  const { title, hint } = splitMessage(message);
  const toneColor = getToneColor(tone)(theme);

  const renderMark = () => {
    if (icon) {
      return <ToastGlyph icon={icon} color={color ?? toneColor} />;
    }

    return tone === 'success' ? (
      <ToastMark name="check" color={theme.palette.success.main} />
    ) : (
      <ToastMark name="alert" color={toneColor} />
    );
  };

  return (
    <ToastCard
      ring={
        <ToastRing
          arc={
            <Box
              component="circle"
              {...TOAST_CIRCLE}
              sx={getArcStyle(toneColor, ARC_LENGTHS[tone])}
            />
          }
        >
          {renderMark()}
        </ToastRing>
      }
      title={title}
      detail={detail ?? hint}
    />
  );
};

export default MessageToast;
