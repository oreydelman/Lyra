import { Grid } from '@mui/material';
import { ReactNode } from 'react';

interface OverviewCardsLayoutProps {
  balance: ReactNode;
  calendar: ReactNode;
  budgets: ReactNode;
  topCategories: ReactNode;
  recentTransactions: ReactNode;
}

const OverviewCardsLayout = ({
  balance,
  calendar,
  budgets,
  topCategories,
  recentTransactions,
}: OverviewCardsLayoutProps) => (
  <>
    <Grid container spacing={4} size={{ xs: 12 }}>
      {balance}
      {calendar}
    </Grid>
    <Grid
      container
      size={{ xs: 12 }}
      spacing={4}
      alignItems={'stretch'}
      sx={{ flex: 1, minHeight: 0 }}
    >
      {budgets}
      {topCategories}
      {recentTransactions}
    </Grid>
  </>
);

export default OverviewCardsLayout;
