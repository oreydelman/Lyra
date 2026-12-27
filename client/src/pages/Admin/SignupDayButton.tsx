import { ButtonBase, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';

import SignupDayLayout from './SignupDayLayout';
import { getSignupBarStyle, getSignupDayStyle } from './styles';

interface SignupDayButtonProps {
  count: number;
  maxCount: number;
  name: string;
  date: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
}

const SignupDayButton = ({
  count,
  maxCount,
  name,
  date,
  description,
  isSelected,
  onSelect,
}: SignupDayButtonProps) => (
  <ButtonBase
    onClick={onSelect}
    aria-pressed={isSelected}
    aria-label={description}
    sx={getSignupDayStyle()}
  >
    <SignupDayLayout
      name={name}
      date={date}
      isSelected={isSelected}
      bar={
        <>
          {count > 0 && (
            <Typography component="span" sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.6 }}>
              {count}
            </Typography>
          )}
          <Row sx={getSignupBarStyle(count / maxCount)}>{null}</Row>
        </>
      }
    />
  </ButtonBase>
);

export default SignupDayButton;
