import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import { Button, Chip, Paper, Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryEditingSwitch from '@/components/features/users/SettingsModal/CategoryEditingSwitch';
import {
  formatConnectionDate,
  formatLastUsed,
} from '@/components/features/users/SettingsModal/connectedAppDates';
import ConnectionAccessLine from '@/components/features/users/SettingsModal/ConnectionAccessLine';
import {
  CONNECTED_APP_ROW,
  getConnectedAppCardStyle,
  getConnectedAppIconStyle,
} from '@/components/features/users/SettingsModal/styles';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { McpConnection } from '@/types/McpConnection';

interface ConnectedAppRowProps {
  connection: McpConnection;
  requestRevoke: () => void;
}

const ConnectedAppRow = ({ connection, requestRevoke }: ConnectedAppRowProps) => {
  const { t } = useTranslation('mcp');

  // Missing for the minutes in which the site is already updated and the server isn't yet.
  const access = connection.access ?? { details: false, files: false, categories: false };
  const KindIcon = connection.kind === 'oauth' ? SmartToyOutlinedIcon : KeyOutlinedIcon;
  const lastUsedLabel = connection.lastUsedAt
    ? t('connectedApps.lastUsed', { time: formatLastUsed(connection.lastUsedAt) })
    : t('connectedApps.neverUsed');

  const details = [
    connection.workspaceName,
    t('connectedApps.connectedOn', { date: formatConnectionDate(connection.createdAt) }),
    lastUsedLabel,
    ...(connection.expiresAt
      ? [t('connectedApps.expiresOn', { date: formatConnectionDate(connection.expiresAt) })]
      : []),
    ...(access.details
      ? [t(access.files ? 'connectedApps.filesAllowed' : 'connectedApps.filesNotAllowed')]
      : []),
  ];

  return (
    <Paper variant="outlined" sx={getConnectedAppCardStyle()}>
      <ListRowLayout
        {...CONNECTED_APP_ROW}
        icon={<KindIcon sx={getConnectedAppIconStyle()} />}
        title={
          <Row spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {connection.name}
            <Chip
              size="small"
              variant="outlined"
              color={connection.kind === 'oauth' ? 'primary' : 'default'}
              label={t(`connectedApps.kind.${connection.kind}`)}
            />
          </Row>
        }
        subtitle={details.join(' · ')}
        endAction={
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={requestRevoke}
            sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
          >
            {t('connectedApps.revoke')}
          </Button>
        }
      >
        <ConnectionAccessLine canEdit={access.categories} />
        {!access.details && (
          <Typography variant="caption" color="text.secondary">
            {t('connectedApps.olderAccess')}
          </Typography>
        )}
      </ListRowLayout>
      {connection.kind === 'oauth' && (
        <CategoryEditingSwitch connection={{ ...connection, access }} />
      )}
    </Paper>
  );
};

export default ConnectedAppRow;
