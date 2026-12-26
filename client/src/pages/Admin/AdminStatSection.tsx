import { Box, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import AdminStatCard, { AdminStatCardProps } from './AdminStatCard';
import { getSectionTitleStyle, getStatGridStyle } from './styles';

interface AdminStatSectionProps {
  title: string;
  stats: AdminStatCardProps[];
}

const AdminStatSection = ({ title, stats }: AdminStatSectionProps) => (
  <Column spacing={1}>
    <Typography variant="caption" sx={getSectionTitleStyle()}>
      {title.toUpperCase()}
    </Typography>
    <Box sx={getStatGridStyle()}>
      {stats.map(stat => (
        <AdminStatCard key={stat.label} {...stat} />
      ))}
    </Box>
  </Column>
);

export default AdminStatSection;
