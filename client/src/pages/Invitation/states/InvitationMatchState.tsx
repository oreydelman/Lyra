import { Alert } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import {
  AcceptInvitationErrorCode,
  useAcceptInvitation,
} from '@/pages/Invitation/hooks/useAcceptInvitation';
import { useDeclineInvitation } from '@/pages/Invitation/hooks/useDeclineInvitation';
import InvitationActionablePersonHeader from '@/pages/Invitation/InvitationActionablePersonHeader';
import InvitationFooterStrip from '@/pages/Invitation/InvitationFooterStrip';
import InvitationLandingShell from '@/pages/Invitation/InvitationLandingShell';
import InvitationSocialProof from '@/pages/Invitation/InvitationSocialProof';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { InvitationPublicView } from '@/types/Workspace';

import InvitationMatchActions from './InvitationMatchActions';

interface InvitationMatchStateProps {
  invitation: InvitationPublicView;
  token: string;
}

const errorTranslationKey = (code: AcceptInvitationErrorCode): string => {
  switch (code) {
    case 'INVITATION_EXPIRED':
      return 'sharedHousehold.landing.acceptErrors.expired';
    case 'MEMBER_CAP_REACHED':
      return 'sharedHousehold.landing.acceptErrors.memberCap';
    case 'EMAIL_MISMATCH':
      return 'sharedHousehold.landing.acceptErrors.emailMismatch';
    case 'WORKSPACE_CAP_REACHED':
      return 'sharedHousehold.landing.acceptErrors.workspaceCap';
    default:
      return 'sharedHousehold.landing.acceptErrors.generic';
  }
};

const InvitationMatchState = ({ invitation, token }: InvitationMatchStateProps) => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();
  const { alertSuccess, alertError } = useSnackbar();
  const [acceptError, setAcceptError] = useState<AcceptInvitationErrorCode | null>(null);

  const accept = useAcceptInvitation({
    token,
    onSuccess: () => {
      alertSuccess(
        t('sharedHousehold.landing.acceptSuccess', { household: invitation.workspaceName })
      );
      navigate(ROUTES.OVERVIEW_URL);
    },
    onError: code => setAcceptError(code),
  });

  const decline = useDeclineInvitation({
    token,
    onSuccess: () => {
      alertSuccess(t('sharedHousehold.landing.match.declineSuccess'));
      navigate(ROUTES.OVERVIEW_URL);
    },
    onError: () => alertError(t('sharedHousehold.landing.match.declineError')),
  });

  const isPending = accept.isPending || decline.isPending;

  const triggerAccept = () => {
    setAcceptError(null);
    accept.mutate();
  };

  return (
    <InvitationLandingShell
      footer={<InvitationFooterStrip invitedEmail={invitation.invitedEmail} />}
    >
      <InvitationActionablePersonHeader invitation={invitation} />
      {acceptError && (
        <Alert severity="warning" sx={{ width: '100%', borderRadius: 2 }}>
          {t(errorTranslationKey(acceptError), { inviter: invitation.inviterName })}
        </Alert>
      )}
      <InvitationMatchActions
        socialProof={
          <InvitationSocialProof
            inviterName={invitation.inviterName}
            inviterPicture={invitation.inviterPicture}
          />
        }
        isDisabled={isPending}
        onAccept={triggerAccept}
        onDecline={() => decline.mutate()}
      />
    </InvitationLandingShell>
  );
};

export default InvitationMatchState;
