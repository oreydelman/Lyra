import { Box, Typography } from '@mui/material';

import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';

import AdminStatCard, { AdminStatCardProps } from './AdminStatCard';
import { getSectionTitleStyle } from './styles';
import { useIsAdminDesktop } from './useIsAdminDesktop';

interface AdminStatGroupProps {
  title: string;
  stats: AdminStatCardProps[];
}

const AdminStatGroup = ({ title, stats }: AdminStatGroupProps) => {
  const isDesktop = useIsAdminDesktop();

  return (
    <Column spacing={1}>
      <Typography variant="caption" sx={getSectionTitleStyle()}>
        {title.toUpperCase()}
      </Typography>
      {isDesktop ? (
        <Row spacing={2}>
          {stats.map(stat => (
            <Box key={stat.label} sx={{ flex: 1 }}>
              <AdminStatCard {...stat} />
            </Box>
          ))}
        </Row>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
          {stats.map(stat => (
            <AdminStatCard key={stat.label} {...stat} />
          ))}
        </Box>
      )}
    </Column>
  );
};

export default AdminStatGroup;
