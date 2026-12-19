import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import PageLayout from '@/components/shared/layout/page/PageLayout';

interface ManagementPageProps {
  title: string;
  subtitle: string;
  isSubtitleDesktopOnly?: boolean;
  children: ReactNode;
}

const ManagementPage = ({
  title,
  subtitle,
  isSubtitleDesktopOnly = false,
  children,
}: ManagementPageProps) => (
  <PageLayout hasNaturalHeight>
    <Column spacing={{ xs: 2.5, md: 3.5 }} sx={{ width: '100%', maxWidth: 880, pt: 0.5 }}>
      <Column spacing={0.5}>
        <Typography
          component="h1"
          sx={{ fontSize: { xs: '1.5rem', md: '1.75rem' }, fontWeight: 700 }}
        >
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ display: { xs: isSubtitleDesktopOnly ? 'none' : 'block', md: 'block' } }}
        >
          {subtitle}
        </Typography>
      </Column>
      {children}
    </Column>
  </PageLayout>
);

export default ManagementPage;
