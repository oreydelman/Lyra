import { ButtonBase, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import { getSignupBarStyle, getSignupDayStyle } from './styles';

interface SignupDayBarProps {
  count: number;
  maxCount: number;
  label: string;
  isLabelHiddenOnPhone: boolean;
  description: string;
  isSelected: boolean;
  isToday: boolean;
  onSelect: () => void;
}

const SignupDayBar = ({
  count,
  maxCount,
  label,
  isLabelHiddenOnPhone,
  description,
  isSelected,
  isToday,
  onSelect,
}: SignupDayBarProps) => (
  <ButtonBase
    onClick={onSelect}
    aria-pressed={isSelected}
    aria-label={description}
    sx={getSignupDayStyle(isSelected, isToday)}
  >
    {count > 0 && (
      <Typography component="span" sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1.6 }}>
        {count}
      </Typography>
    )}
    <Row sx={getSignupBarStyle(count, maxCount)}>{null}</Row>
    <Typography
      component="span"
      noWrap
      sx={{
        fontSize: 12,
        height: 20,
        mt: 0.5,
        overflow: 'visible',
        fontWeight: isSelected ? 600 : 400,
        color: isSelected ? 'text.primary' : 'text.secondary',
        visibility: { xs: isLabelHiddenOnPhone ? 'hidden' : 'visible', sm: 'visible' },
      }}
    >
      {label}
    </Typography>
  </ButtonBase>
);

export default SignupDayBar;
