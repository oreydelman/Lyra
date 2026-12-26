import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

// Read left to right, but placed and wrapped from the side the screen's language starts on.
const EmailAddress = ({ email }: { email: string }) => {
  const { i18n } = useTranslation();

  return (
    <Typography
      component="span"
      fontWeight={700}
      color="text.primary"
      dir="ltr"
      style={{ textAlign: i18n.dir() === 'rtl' ? 'right' : 'left' }}
      sx={{ overflowWrap: 'anywhere', minWidth: 0 }}
    >
      {email}
    </Typography>
  );
};

export default EmailAddress;
