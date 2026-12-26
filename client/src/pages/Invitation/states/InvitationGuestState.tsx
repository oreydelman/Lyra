import { Button, Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { Avatar } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import HouseholdContextCard from '@/pages/Invitation/HouseholdContextCard';
import { maskEmail } from '@/pages/Invitation/utils/maskEmail';
import AuthSwitchLine from '@/pages/Login/AuthSwitchLine';
import { InvitationPublicView } from '@/types/Workspace';
import { buildAuthUrl } from '@/utils/authUrls';

import { getGuestGroupStyle, getGuestPageStyle } from './styles';

interface InvitationGuestStateProps {
  invitation: InvitationPublicView;
  returnTo: string;
}

const InvitationGuestState = ({ invitation, returnTo }: InvitationGuestStateProps) => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();

  return (
    <ScrollableColumn component="main" sx={getGuestPageStyle}>
      <Column spacing={2.5} alignItems="center" textAlign="center" sx={getGuestGroupStyle}>
        <Avatar
          src={invitation.inviterPicture}
          name={invitation.inviterName}
          size="large"
          color="primary"
        />
        <Column spacing={0.5}>
          <Typography variant="h5" component="h1" fontWeight={700}>
            {t('sharedHousehold.landing.inviteHeadline', { inviter: invitation.inviterName })}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('sharedHousehold.landing.inviteSubtitle')}
          </Typography>
        </Column>
        <HouseholdContextCard
          name={invitation.workspaceName}
          color={invitation.workspaceColor}
        />
        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={() => navigate(buildAuthUrl(ROUTES.SIGNUP_URL, returnTo))}
        >
          {t('sharedHousehold.landing.guest.joinCta')}
        </Button>
        <AuthSwitchLine
          prompt={t('sharedHousehold.landing.guest.haveAccount')}
          linkLabel={t('sharedHousehold.landing.guest.signIn')}
          onSwitch={() => navigate(buildAuthUrl(ROUTES.LOGIN_URL, returnTo))}
        />
      </Column>
      <Typography variant="caption" color="text.secondary" textAlign="center">
        {t('sharedHousehold.landing.footer', { email: maskEmail(invitation.invitedEmail) })}
      </Typography>
    </ScrollableColumn>
  );
};

export default InvitationGuestState;
