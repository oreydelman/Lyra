import { Avatar, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { SIGNED_IN_AVATAR_SIZE, SIGNED_IN_ROW } from '@/pages/McpConsent/styles';
import { UserDto } from '@/types/User';

const McpSignedInAs = ({ user }: { user: UserDto }) => {
  const { t } = useTranslation('mcp');

  return (
    <ListRowLayout
      {...SIGNED_IN_ROW}
      icon={
        <Avatar
          src={user.picture}
          alt={user.name}
          sx={{ width: SIGNED_IN_AVATAR_SIZE, height: SIGNED_IN_AVATAR_SIZE }}
        />
      }
      title={
        <>
          {t('consent.signedInAs')}{' '}
          <Typography component="bdi" variant="body2" fontWeight={600} color="text.primary">
            {user.name || user.email}
          </Typography>
        </>
      }
      subtitle={user.name && user.email}
    />
  );
};

export default McpSignedInAs;
