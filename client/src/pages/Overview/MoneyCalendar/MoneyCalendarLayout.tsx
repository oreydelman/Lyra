import { Divider } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

interface MoneyCalendarLayoutProps {
  grid: ReactNode;
  // Phones show the selected day under the grid, wider screens list what is coming beside it.
  dayDetails: ReactNode;
  sideList: ReactNode;
}

const MoneyCalendarLayout = ({ grid, dayDetails, sideList }: MoneyCalendarLayoutProps) => {
  const isSmallScreen = useIsSmallScreen();

  return isSmallScreen ? (
    <Column spacing={1}>
      {grid}
      <Divider />
      {dayDetails}
    </Column>
  ) : (
    <Row spacing={3} sx={{ flex: 1 }}>
      <Column sx={{ flex: '1 1 50%', minWidth: 240, maxWidth: 380 }}>{grid}</Column>
      {sideList}
    </Row>
  );
};

export default MoneyCalendarLayout;
