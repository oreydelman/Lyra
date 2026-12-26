import { Alert, Button } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

interface SignInFailedAlertProps {
  onCreateAccount: () => void;
  onForgotPassword: () => void;
}

// Lyra-only: MyUI has no inline alert that carries its own two ways out.
// One message for wrong email, wrong password and Google-only accounts, so nothing is revealed.
const SignInFailedAlert = ({ onCreateAccount, onForgotPassword }: SignInFailedAlertProps) => {
  const { t } = useTranslation('login');

  return (
    <Alert severity="error" role="alert" sx={{ borderRadius: 3 }}>
      <Column spacing={1.5}>
        <span>{t('signin.invalid')}</span>
        <Row spacing={1} flexWrap="wrap" useFlexGap>
          <Button variant="outlined" color="inherit" size="small" onClick={onCreateAccount}>
            {t('signin.noAccountAction')}
          </Button>
          <Button variant="outlined" color="inherit" size="small" onClick={onForgotPassword}>
            {t('signin.forgot')}
          </Button>
        </Row>
      </Column>
    </Alert>
  );
};

export default SignInFailedAlert;
