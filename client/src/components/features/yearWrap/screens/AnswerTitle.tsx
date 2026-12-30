import { Typography } from '@mui/material';

import { getTitleStyle } from '@/components/features/yearWrap/styles';
import MovingText from '@/components/features/yearWrap/text/MovingText';

interface AnswerTitleProps {
  children: string;
  component?: 'h2' | 'p';
}

/** The large print of a screen. */
const AnswerTitle = ({ children, component = 'p' }: AnswerTitleProps) => (
  <Typography component={component} sx={getTitleStyle(children.length)}>
    <MovingText by="letter">{children}</MovingText>
  </Typography>
);

export default AnswerTitle;
