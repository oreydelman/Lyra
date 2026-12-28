import { Link, Typography } from '@mui/material';

interface AuthSwitchLineProps {
  prompt: string;
  linkLabel: string;
  onSwitch?: () => void;
  align?: 'start' | 'center';
}

const AuthSwitchLine = ({ prompt, linkLabel, onSwitch, align = 'center' }: AuthSwitchLineProps) => (
  <Typography
    variant="body2"
    color="text.secondary"
    textAlign={align === 'center' ? 'center' : undefined}
  >
    {prompt}{' '}
    <Link
      component="button"
      type="button"
      onClick={onSwitch}
      disabled={!onSwitch}
      sx={{ verticalAlign: 'baseline', fontWeight: 700 }}
    >
      {linkLabel}
    </Link>
  </Typography>
);

export default AuthSwitchLine;
