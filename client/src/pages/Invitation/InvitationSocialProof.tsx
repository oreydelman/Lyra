import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import InviterAvatar from '@/pages/Invitation/InviterAvatar';
import { SOCIAL_PROOF_AVATAR_SIZE } from '@/pages/Invitation/styles';
import { getFirstName } from '@/pages/Invitation/utils/nameUtils';

interface InvitationSocialProofProps {
  inviterName: string;
  inviterPicture?: string;
}

const InvitationSocialProof = ({ inviterName, inviterPicture }: InvitationSocialProofProps) => {
  const { t } = useTranslation('user');

  return (
    <Row spacing={1} alignItems="center" justifyContent="center">
      <InviterAvatar name={inviterName} picture={inviterPicture} size={SOCIAL_PROOF_AVATAR_SIZE} />
      <Typography variant="caption" color="text.secondary">
        {t('sharedHousehold.landing.socialProof', { inviter: getFirstName(inviterName) })}
      </Typography>
    </Row>
  );
};

export default InvitationSocialProof;
