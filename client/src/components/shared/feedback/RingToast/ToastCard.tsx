import { Box, Theme, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import {
  getToastCardStyle,
  getToastDetailStyle,
  getToastRowStyle,
  getToastTitleStyle,
} from '@/components/shared/feedback/RingToast/styles';

interface ToastCardProps {
  ring: ReactNode;
  title: ReactNode;
  titleColor?: string | ((theme: Theme) => string);
  detail?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
}

// Not MyUI's snackbar: the ring is Lyra's own, the one its budgets page draws.
const ToastCard = ({
  ring,
  title,
  titleColor = 'text.primary',
  detail,
  action,
  footer,
}: ToastCardProps) => (
  <Box sx={getToastCardStyle}>
    <Row alignItems="center" spacing={1.5} sx={getToastRowStyle(!!action)}>
      {ring}
      <Column flex={1} minWidth={0}>
        <Typography component="div" sx={{ ...getToastTitleStyle(), color: titleColor }}>
          {title}
        </Typography>
        {detail && (
          <Typography component="div" color="text.secondary" sx={getToastDetailStyle()}>
            {detail}
          </Typography>
        )}
      </Column>
      {action}
    </Row>
    {footer}
  </Box>
);

export default ToastCard;
