import { Card, Grid } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import MoneyCardHeader from '@/pages/Overview/MoneyCard/MoneyCardHeader';
import { HEADER_HEIGHT } from '@/pages/Overview/MoneyCard/styles';

interface MoneyCardLayoutProps {
  title: ReactNode;
  detail?: ReactNode;
  viewSwitch?: ReactNode;
  children: ReactNode;
}

const MoneyCardLayout = ({ title, detail, viewSwitch, children }: MoneyCardLayoutProps) => (
  <Grid size={{ xs: 12, md: 6, lg: 7, xl: 8 }}>
    <Card sx={{ p: { xs: 2, sm: 2.5 }, height: '100%', width: '100%' }}>
      <Column spacing={1} height="100%">
        <MoneyCardHeader
          title={title}
          detail={detail}
          viewSwitch={viewSwitch}
          minHeight={HEADER_HEIGHT}
        />
        {children}
      </Column>
    </Card>
  </Grid>
);

export default MoneyCardLayout;
