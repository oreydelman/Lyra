import { useTranslation } from 'react-i18next';

import HouseholdContextCard from '@/pages/Invitation/HouseholdContextCard';
import InvitationPersonHeader from '@/pages/Invitation/InvitationPersonHeader';
import InviterAvatar from '@/pages/Invitation/InviterAvatar';
import { InvitationPublicView } from '@/types/Workspace';

interface InvitationActionablePersonHeaderProps {
  invitation: InvitationPublicView;
}

const InvitationActionablePersonHeader = ({
  invitation,
}: InvitationActionablePersonHeaderProps) => {
  const { t } = useTranslation('user');

  return (
    <InvitationPersonHeader
      avatar={<InviterAvatar name={invitation.inviterName} picture={invitation.inviterPicture} />}
      headline={t('sharedHousehold.landing.inviteHeadline', { inviter: invitation.inviterName })}
      household={
        <HouseholdContextCard name={invitation.workspaceName} color={invitation.workspaceColor} />
      }
    />
  );
};

export default InvitationActionablePersonHeader;
