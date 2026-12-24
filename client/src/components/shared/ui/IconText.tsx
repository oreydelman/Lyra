import { Box, Stack, StackProps, Typography, TypographyProps } from '@mui/material';
import { ReactNode } from 'react';

interface IconTextProps extends Omit<StackProps, 'children'> {
  icon?: ReactNode;
  children: ReactNode;
  variant?: TypographyProps['variant'];
}

// Lyra-only for now: MyUI has no icon-and-text line.
const IconText = ({ icon, children, variant, ...props }: IconTextProps) => (
  <Stack direction="row" alignItems="center" spacing={0.75} {...props}>
    {icon && (
      <Box component="span" sx={{ display: 'flex', flexShrink: 0 }}>
        {icon}
      </Box>
    )}
    {/* A tight line box keeps the icon level with Hebrew letters. */}
    <Typography component="span" variant={variant} color="inherit" lineHeight={1.25}>
      {children}
    </Typography>
  </Stack>
);

export default IconText;
