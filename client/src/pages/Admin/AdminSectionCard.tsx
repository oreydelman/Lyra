import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

import { getSectionCardStyle, getSectionTitleStyle } from './styles';

interface AdminSectionCardProps {
  title: string;
  children: ReactNode;
}

const AdminSectionCard = ({ title, children }: AdminSectionCardProps) => (
  <Box sx={getSectionCardStyle()}>
    <Typography
      variant="caption"
      sx={{ ...getSectionTitleStyle(), px: 2, pt: 2, display: 'block' }}
    >
      {title.toUpperCase()}
    </Typography>
    <Box sx={{ p: 2 }}>{children}</Box>
  </Box>
);

export default AdminSectionCard;
