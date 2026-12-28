import { Button, Link } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getAcceptButtonStyle, getDeclineLinkStyle } from '@/pages/Invitation/styles';

interface InvitationMatchActionsProps {
  socialProof: ReactNode;
  isDisabled: boolean;
  onAccept?: () => void;
  onDecline?: () => void;
}

const InvitationMatchActions = ({
  socialProof,
  isDisabled,
  onAccept,
  onDecline,
}: InvitationMatchActionsProps) => {
  const { t } = useTranslation('user');

  return (
    <Column spacing={1.5} sx={{ width: '100%' }}>
      {socialProof}
      <Button
        variant="contained"
        size="large"
        onClick={onAccept}
        disabled={isDisabled}
        sx={getAcceptButtonStyle()}
      >
        {t('sharedHousehold.landing.match.accept')}
      </Button>
      <Row justifyContent="center">
        <Link
          component="button"
          type="button"
          variant="caption"
          color="text.secondary"
          underline="hover"
          disabled={isDisabled}
          onClick={onDecline}
          sx={getDeclineLinkStyle(isDisabled)}
        >
          {t('sharedHousehold.landing.declineLink')}
        </Link>
      </Row>
    </Column>
  );
};

export default InvitationMatchActions;
