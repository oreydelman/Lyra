import { Card, Grid } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { useIsMobile } from '@/hooks/common/useIsMobile';

interface BalanceCardProps {
  accountSelect: ReactNode;
  checkPrompt?: ReactNode;
  children: ReactNode;
}

// The card itself never waits for data: only what is passed in swaps between skeleton and real.
const BalanceCard = ({ accountSelect, checkPrompt, children }: BalanceCardProps) => {
  const isMobile = useIsMobile();

  return (
    <Grid size={{ xs: 12, md: 6, lg: 5, xl: 4 }}>
      <Card sx={{ p: 3, height: '100%' }}>
        <Column height={'100%'} justifyContent={'center'} spacing={2}>
          <Row
            alignItems="center"
            justifyContent={isMobile && !checkPrompt ? 'center' : 'space-between'}
            spacing={1}
          >
            {accountSelect}
            {checkPrompt}
          </Row>
          {children}
        </Column>
      </Card>
    </Grid>
  );
};

export default BalanceCard;
