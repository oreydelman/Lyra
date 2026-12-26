import { Paper, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface ReviewCardLayoutProps {
  date: ReactNode;
  nameField: ReactNode;
  amount: ReactNode;
  categoryField: ReactNode;
  applyField: ReactNode;
}

const ReviewCardLayout = ({
  date,
  nameField,
  amount,
  categoryField,
  applyField,
}: ReviewCardLayoutProps) => (
  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
    <Column spacing={1.5}>
      <Typography variant="caption" component="div" color="text.secondary">
        {date}
      </Typography>
      <Row spacing={1.5} justifyContent="space-between" alignItems="center">
        {nameField}
        {amount}
      </Row>
      {categoryField}
      {applyField}
    </Column>
  </Paper>
);

export default ReviewCardLayout;
