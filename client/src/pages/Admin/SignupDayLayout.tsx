import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getSignupBarAreaStyle, getSignupDayLabelStyle } from './styles';

interface SignupDayLayoutProps {
  bar: ReactNode;
  name: ReactNode;
  date: ReactNode;
  isSelected?: boolean;
}

const SignupDayLayout = ({ bar, name, date, isSelected = false }: SignupDayLayoutProps) => (
  <>
    <Column sx={getSignupBarAreaStyle()}>{bar}</Column>
    <Column
      className="signup-day-label"
      data-selected={isSelected || undefined}
      sx={getSignupDayLabelStyle(isSelected)}
    >
      <Typography
        component="div"
        noWrap
        sx={{ fontSize: 'inherit', fontWeight: 700, lineHeight: 1.4 }}
      >
        {name}
      </Typography>
      <Typography
        component="div"
        noWrap
        sx={{
          fontSize: 'inherit',
          lineHeight: 1.4,
          color: isSelected ? 'inherit' : 'text.secondary',
        }}
      >
        {date}
      </Typography>
    </Column>
  </>
);

export default SignupDayLayout;
