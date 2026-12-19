import CheckIcon from '@mui/icons-material/Check';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';


interface UserSetupStepProps {
  label: string;
  isDone: boolean;
}

const UserSetupStep = ({ label, isDone }: UserSetupStepProps) => (
  <Column alignItems="center" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
    <Row
      alignItems="center"
      justifyContent="center"
      sx={{
        width: 26,
        height: 26,
        borderRadius: '50%',
        bgcolor: isDone ? 'success.main' : 'transparent',
        border: isDone ? 'none' : '1.5px dashed',
        borderColor: 'text.disabled',
        color: 'success.contrastText',
      }}
    >
      {isDone ? <CheckIcon sx={{ fontSize: 16 }} /> : null}
    </Row>
    <Typography
      variant="caption"
      color={isDone ? 'text.primary' : 'text.secondary'}
      textAlign="center"
    >
      {label}
    </Typography>
  </Column>
);

export default UserSetupStep;
