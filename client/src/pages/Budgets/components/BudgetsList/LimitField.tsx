import { Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Row } from '@oreydelman/myui/layout';

import { getLimitFieldStyle } from '@/pages/Budgets/components/BudgetsList/styles';

interface LimitFieldProps {
  label: string;
  cancel: () => void;
}

const LimitField = ({ label, cancel }: LimitFieldProps) => (
  <Row alignItems="center" spacing={1}>
    <Typography variant="body2" color="text.secondary" aria-hidden>
      {label}
    </Typography>
    <TextInput
      name="limit"
      type="number"
      variant="standard"
      stepper={false}
      autoFocus
      onKeyDown={({ key }) => {
        if (key === 'Escape') {
          cancel();
        }
      }}
      slotProps={{ htmlInput: { 'aria-label': label } }}
      sx={getLimitFieldStyle()}
    />
  </Row>
);

export default LimitField;
