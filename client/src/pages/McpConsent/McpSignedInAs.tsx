import { Avatar, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { UserDto } from '@/types/User';

const McpSignedInAs = ({ user }: { user: UserDto }) => {
  const { t } = useTranslation('mcp');

  return (
    <Row spacing={1.5} alignItems="center">
      <Avatar src={user.picture} alt={user.name} sx={{ width: 36, height: 36 }} />
      <Column sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {t('consent.signedInAs')}{' '}
          <Typography component="bdi" variant="body2" fontWeight={600} color="text.primary">
            {user.name || user.email}
          </Typography>
        </Typography>
        {user.name && (
          <Typography variant="caption" color="text.secondary" noWrap>
            {user.email}
          </Typography>
        )}
      </Column>
    </Row>
  );
};

export default McpSignedInAs;
