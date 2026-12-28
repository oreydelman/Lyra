import { Box, Skeleton, Typography, TypographyProps } from '@mui/material';

interface SkeletonTextProps extends Omit<TypographyProps, 'children'> {
  width?: number | string;
  sample?: string;
}

// A line of text that hasn't loaded. It sits in the same Typography as the real text, so the line
// height always matches. `sample` gives the bar the width of a likely value in that font.
const SkeletonText = ({ width, sample, ...typographyProps }: SkeletonTextProps) => (
  <Typography component="span" display="block" aria-hidden {...typographyProps}>
    <Skeleton width={width}>{sample && <Box component="span">{sample}</Box>}</Skeleton>
  </Typography>
);

export default SkeletonText;
