import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

interface UserTotalProps {
  value: ReactNode;
  label: string;
}

const UserTotal = ({ value, label }: UserTotalProps) => (
  <Column
    sx={{
      px: 1.75,
      '&:first-of-type': { paddingInlineStart: 0 },
      '&:last-of-type': { paddingInlineEnd: 0 },
    }}
  >
    <Typography component="div" sx={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.15 }}>
      {value}
    </Typography>
    <Typography sx={{ fontSize: 13, color: 'text.secondary', whiteSpace: 'nowrap' }}>
      {label}
    </Typography>
  </Column>
);

export default UserTotal;
