import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded';
import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import InvitationLandingShell from '@/pages/Invitation/InvitationLandingShell';
import InvitationStateBadge from '@/pages/Invitation/InvitationStateBadge';
import { useAuth } from '@/providers/AuthProvider';

const InvitationInvalidState = () => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <InvitationLandingShell>
      <Column spacing={2} alignItems="center" sx={{ textAlign: 'center', width: '100%' }}>
        <InvitationStateBadge icon={LinkOffRoundedIcon} tone="neutral" size={72} />
        <Typography variant="h6" fontWeight={700}>
          {t('sharedHousehold.landing.invalid.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('sharedHousehold.landing.invalid.body')}
        </Typography>
      </Column>
      <Button
        variant="outlined"
        onClick={() => navigate(user ? ROUTES.OVERVIEW_URL : ROUTES.HOME_URL)}
        sx={{ width: '100%', borderRadius: 2 }}
      >
        {t('sharedHousehold.landing.invalid.backToApp')}
      </Button>
    </InvitationLandingShell>
  );
};

export default InvitationInvalidState;
