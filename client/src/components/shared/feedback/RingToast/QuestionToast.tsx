import { Button, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getCountStyle, getToastButtonStyle } from '@/components/shared/feedback/RingToast/styles';
import ToastCard from '@/components/shared/feedback/RingToast/ToastCard';
import ToastLayer from '@/components/shared/feedback/RingToast/ToastLayer';

interface QuestionToastProps {
  count: number;
  title: string;
  question: string;
  confirmLabel: string;
  dismissLabel: string;
  onConfirm: () => void;
  onDismiss: () => void;
}

// It waits for an answer, so nothing counts down.
const QuestionToast = ({
  count,
  title,
  question,
  confirmLabel,
  dismissLabel,
  onConfirm,
  onDismiss,
}: QuestionToastProps) => (
  <ToastLayer isOpen toastKey={title} place="action">
    <ToastCard
      ring={
        <Typography component="span" aria-hidden sx={getCountStyle()}>
          {count}
        </Typography>
      }
      title={title}
      detail={question}
      footer={
        <Row spacing={1} sx={{ px: 1.25, pt: 0.25, pb: 1.25 }}>
          <Button variant="text" onClick={onDismiss} sx={getToastButtonStyle()}>
            {dismissLabel}
          </Button>
          <Button variant="contained" onClick={onConfirm} sx={{ ...getToastButtonStyle(), flex: 1 }}>
            {confirmLabel}
          </Button>
        </Row>
      }
    />
  </ToastLayer>
);

export default QuestionToast;
