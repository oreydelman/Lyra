import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getFooterStripStyle } from '@/pages/Invitation/styles';
import { maskEmail } from '@/pages/Invitation/utils/maskEmail';

interface InvitationFooterStripProps {
  invitedEmail: string;
}

const InvitationFooterStrip = ({ invitedEmail }: InvitationFooterStripProps) => {
  const { t } = useTranslation('user');

  return (
    <Row justifyContent="center" sx={getFooterStripStyle()}>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
        {t('sharedHousehold.landing.footer', { email: maskEmail(invitedEmail) })}
      </Typography>
    </Row>
  );
};

export default InvitationFooterStrip;
