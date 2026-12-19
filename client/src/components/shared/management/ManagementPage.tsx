import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import PageLayout from '@/components/shared/layout/page/PageLayout';

interface ManagementPageProps {
  title: string;
  children: ReactNode;
}

// The top bar already shows the title on desktop, so only phones get it in the page.
const ManagementPage = ({ title, children }: ManagementPageProps) => (
  <PageLayout hasNaturalHeight>
    <Column
      spacing={{ xs: 2.5, md: 3.5 }}
      sx={{ width: '100%', maxWidth: 880, alignSelf: 'center', pt: 0.5 }}
    >
      <Typography
        component="h1"
        sx={{ display: { xs: 'block', md: 'none' }, fontSize: '1.5rem', fontWeight: 700 }}
      >
        {title}
      </Typography>
      {children}
    </Column>
  </PageLayout>
);

export default ManagementPage;
