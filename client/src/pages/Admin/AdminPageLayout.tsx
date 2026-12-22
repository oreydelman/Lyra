import { PageLayout, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface AdminPageLayoutProps {
  children: ReactNode;
}

// AppLayout's own page scroller has no themed scrollbar, so admin pages scroll inside this one.
const AdminPageLayout = ({ children }: AdminPageLayoutProps) => (
  <ScrollableColumn flex={1} minHeight={0} width="100%" sx={{ pr: { xs: 0, md: 0 } }}>
    <PageLayout hasNaturalHeight spacing={3}>
      {children}
    </PageLayout>
  </ScrollableColumn>
);

export default AdminPageLayout;
