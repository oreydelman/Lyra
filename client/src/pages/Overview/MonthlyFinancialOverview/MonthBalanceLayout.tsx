import { Divider } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { useIsLargeScreen } from '@/hooks/common/useIsLargeScreen';

interface MonthBalanceLayoutProps {
  balance: ReactNode;
  projectedBalance: ReactNode;
  income: ReactNode;
  expenses: ReactNode;
  net: ReactNode;
  usage: ReactNode;
}

const MonthBalanceLayout = ({
  balance,
  projectedBalance,
  income,
  expenses,
  net,
  usage,
}: MonthBalanceLayoutProps) => {
  const isLargeScreen = useIsLargeScreen();

  return (
    <>
      <Row spacing={1} alignItems="center" justifyContent="space-evenly">
        {balance}
        <Divider orientation="vertical" flexItem sx={{ mx: 2, borderColor: 'divider' }} />
        {projectedBalance}
      </Row>
      <Column spacing={1}>
        <Row spacing={2} justifyContent="space-evenly">
          {income}
          {expenses}
          {isLargeScreen && net}
        </Row>
        {usage}
      </Column>
    </>
  );
};

export default MonthBalanceLayout;
