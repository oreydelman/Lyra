import { Avatar } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import HouseholdContextCard from '@/pages/Invitation/HouseholdContextCard';
import { maskEmail } from '@/pages/Invitation/utils/maskEmail';
import { InvitationPublicView } from '@/types/Workspace';

import InvitationGuestLayout from './InvitationGuestLayout';
import { useGuestNavigation } from './useGuestNavigation';

interface InvitationGuestStateProps {
  invitation: InvitationPublicView;
  returnTo: string;
}

const InvitationGuestState = ({ invitation, returnTo }: InvitationGuestStateProps) => {
  const { t } = useTranslation('user');
  const { openSignup, openLogin } = useGuestNavigation(returnTo);

  return (
    <InvitationGuestLayout
      avatar={
        <Avatar
          src={invitation.inviterPicture}
          name={invitation.inviterName}
          size="large"
          color="primary"
        />
      }
      headline={t('sharedHousehold.landing.inviteHeadline', { inviter: invitation.inviterName })}
      household={
        <HouseholdContextCard name={invitation.workspaceName} color={invitation.workspaceColor} />
      }
      footer={t('sharedHousehold.landing.footer', { email: maskEmail(invitation.invitedEmail) })}
      onJoin={openSignup}
      onSignIn={openLogin}
    />
  );
};

export default InvitationGuestState;
