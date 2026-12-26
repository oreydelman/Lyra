import { Link, Typography } from '@mui/material';
import { Trans, useTranslation } from 'react-i18next';

import { ROUTES } from '@/constants/Routes';

const legalLink = (href: string) => (
  <Link href={href} target="_blank" rel="noopener noreferrer" color="inherit" underline="always" />
);

const LegalNotice = () => {
  const { t } = useTranslation('login');

  return (
    <Typography variant="caption" color="text.secondary" textAlign="center">
      <Trans
        i18nKey="legal_acceptance"
        t={t}
        components={{
          1: legalLink(ROUTES.TERMS_OF_SERVICE_URL),
          2: legalLink(ROUTES.PRIVACY_POLICY_URL),
        }}
      />
    </Typography>
  );
};

export default LegalNotice;
