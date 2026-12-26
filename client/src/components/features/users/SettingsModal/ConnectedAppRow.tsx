import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import SmartToyOutlinedIcon from '@mui/icons-material/SmartToyOutlined';
import { Button, Chip, Paper } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import {
  formatConnectionDate,
  formatLastUsed,
} from '@/components/features/users/SettingsModal/connectedAppDates';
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
      />
    </Paper>
  );
};

export default ConnectedAppRow;
