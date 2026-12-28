import { PASSWORD_MIN_LENGTH } from '@lyra/shared';
import CheckIcon from '@mui/icons-material/Check';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

interface PasswordRuleHintProps {
  password: string;
}

const PasswordRuleHint = ({ password }: PasswordRuleHintProps) => {
  const { t } = useTranslation('login');
  const isMet = password.length >= PASSWORD_MIN_LENGTH;

  return (
    <Row spacing={0.75} alignItems="center" aria-live="polite" data-met={isMet}>
      <CheckIcon
        fontSize="small"
        aria-hidden
        sx={{ color: isMet ? 'success.main' : 'text.disabled' }}
      />
      <Typography variant="caption" sx={{ color: isMet ? 'success.main' : 'text.secondary' }}>
        {t('passwordRule')}
      </Typography>
    </Row>
  );
};

export default PasswordRuleHint;
