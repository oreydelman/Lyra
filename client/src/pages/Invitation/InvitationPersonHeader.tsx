import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface InvitationPersonHeaderProps {
  avatar: ReactNode;
  headline: ReactNode;
  household: ReactNode;
}

const InvitationPersonHeader = ({ avatar, headline, household }: InvitationPersonHeaderProps) => {
  const { t } = useTranslation('user');

  return (
    <Column spacing={2} alignItems="center" sx={{ width: '100%' }}>
      {avatar}
      <Column spacing={0.5} alignItems="center" sx={{ textAlign: 'center' }}>
        <Typography component="div" sx={{ fontSize: 18, fontWeight: 500, color: 'text.primary' }}>
          {headline}
        </Typography>
        <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
          {t('sharedHousehold.landing.inviteSubtitle')}
        </Typography>
      </Column>
      {household}
    </Column>
  );
};

export default InvitationPersonHeader;
