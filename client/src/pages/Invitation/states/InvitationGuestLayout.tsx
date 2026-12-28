import { Button, Typography } from '@mui/material';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import AuthSwitchLine from '@/pages/Login/AuthSwitchLine';

import { getGuestGroupStyle, getGuestPageStyle } from './styles';

interface InvitationGuestLayoutProps {
  avatar: ReactNode;
  headline: ReactNode;
  household: ReactNode;
  footer: ReactNode;
  onJoin?: () => void;
  onSignIn?: () => void;
}

const InvitationGuestLayout = ({
  avatar,
  headline,
  household,
  footer,
  onJoin,
  onSignIn,
}: InvitationGuestLayoutProps) => {
  const { t } = useTranslation('user');

  return (
    <ScrollableColumn component="main" sx={getGuestPageStyle}>
      <Column spacing={2.5} alignItems="center" textAlign="center" sx={getGuestGroupStyle}>
        {avatar}
        <Column spacing={0.5}>
          <Typography variant="h5" component="h1" fontWeight={700}>
            {headline}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('sharedHousehold.landing.inviteSubtitle')}
          </Typography>
        </Column>
        {household}
        <Button variant="contained" size="large" fullWidth onClick={onJoin} disabled={!onJoin}>
          {t('sharedHousehold.landing.guest.joinCta')}
        </Button>
        <AuthSwitchLine
          prompt={t('sharedHousehold.landing.guest.haveAccount')}
          linkLabel={t('sharedHousehold.landing.guest.signIn')}
          onSwitch={onSignIn}
        />
      </Column>
      <Typography variant="caption" component="div" color="text.secondary" textAlign="center">
        {footer}
      </Typography>
    </ScrollableColumn>
  );
};

export default InvitationGuestLayout;
