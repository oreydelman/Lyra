import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface UserTotalProps {
  value: ReactNode;
  label: string;
}

const UserTotal = ({ value, label }: UserTotalProps) => (
  <Row alignItems="baseline" sx={{ gap: 0.75, whiteSpace: 'nowrap' }}>
    <Typography component="div" sx={{ fontSize: 26, fontWeight: 700, lineHeight: 1.2 }}>
      {value}
    </Typography>
    <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>{label}</Typography>
  </Row>
);

export default UserTotal;
