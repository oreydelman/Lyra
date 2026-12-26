import { Divider, Paper } from '@mui/material';
import { ReactNode } from 'react';

interface MobileTransactionsTotalsCardProps {
  income: ReactNode;
  expenses: ReactNode;
}

const MobileTransactionsTotalsCard = ({ income, expenses }: MobileTransactionsTotalsCardProps) => (
  <Paper elevation={0} sx={{ display: 'flex', flexShrink: 0, py: 0.75, borderRadius: '12px' }}>
    {income}
    <Divider orientation="vertical" flexItem />
    {expenses}
  </Paper>
);

export default MobileTransactionsTotalsCard;
