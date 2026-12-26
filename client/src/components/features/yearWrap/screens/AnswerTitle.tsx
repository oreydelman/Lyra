import { Typography } from '@mui/material';

import type { NoteInk } from '@/components/features/yearWrap/inks';
import { getHatchStyle, getTitleStyle } from '@/components/features/yearWrap/styles';

interface AnswerTitleProps {
  children: string;
  ink: NoteInk;
}

/** The large print of a note. */
const AnswerTitle = ({ children, ink }: AnswerTitleProps) => (
  <Typography component="p" sx={[getTitleStyle(children.length), getHatchStyle(ink)].flat()}>
    {/* bdi, not dir="auto": an English name keeps its order but stays on the Hebrew side. */}
    <bdi>{children}</bdi>
  </Typography>
);

export default AnswerTitle;
