import { Link, Typography } from '@mui/material';

interface AuthSwitchLineProps {
  prompt: string;
  linkLabel: string;
  onSwitch: () => void;
}

const AuthSwitchLine = ({ prompt, linkLabel, onSwitch }: AuthSwitchLineProps) => (
  <Typography variant="body2" color="text.secondary" textAlign="center">
    {prompt}{' '}
    <Link
      component="button"
      type="button"
      onClick={onSwitch}
      sx={{ verticalAlign: 'baseline', fontWeight: 700 }}
    >
      {linkLabel}
    </Link>
  </Typography>
);

export default AuthSwitchLine;
