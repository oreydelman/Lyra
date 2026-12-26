import HistoryToggleOffRoundedIcon from '@mui/icons-material/HistoryToggleOffRounded';
import { Button, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import InvitationLandingShell from '@/pages/Invitation/InvitationLandingShell';
import InvitationStateBadge from '@/pages/Invitation/InvitationStateBadge';
import { useAuth } from '@/providers/AuthProvider';
import { InvitationPublicView } from '@/types/Workspace';

interface InvitationExpiredStateProps {
  invitation: InvitationPublicView;
}

const InvitationExpiredState = ({ invitation }: InvitationExpiredStateProps) => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <InvitationLandingShell>
      <Column spacing={2} alignItems="center" sx={{ textAlign: 'center', width: '100%' }}>
        <InvitationStateBadge icon={HistoryToggleOffRoundedIcon} tone="neutral" size={72} />
        <Typography variant="h6" fontWeight={700}>
          {t('sharedHousehold.landing.expired.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('sharedHousehold.landing.expired.body', {
            household: invitation.workspaceName,
            inviter: invitation.inviterName,
          })}
        </Typography>
      </Column>
      <Button
        variant="outlined"
        onClick={() => navigate(user ? ROUTES.OVERVIEW_URL : ROUTES.HOME_URL)}
        sx={{ width: '100%', borderRadius: 2 }}
      >
        {t('sharedHousehold.landing.expired.backToApp')}
      </Button>
    </InvitationLandingShell>
  );
};

export default InvitationExpiredState;
