import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { Chip, Divider, Paper, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getStatusTextColor } from '@/components/features/mcp/getStatusTextColor';
import { getScopeGridStyle } from '@/pages/McpConsent/styles';
import { WorkspaceType } from '@/types/Workspace';

const COMMON_SCOPES = ['transactions', 'accounts', 'budgets', 'recurring', 'goals'] as const;

interface McpScopeListProps {
  workspaceType?: WorkspaceType;
  children: ReactNode;
}

const McpScopeList = ({ workspaceType, children }: McpScopeListProps) => {
  const { t } = useTranslation('mcp');

  // Investments belong to a person, so a connection to a shared household never sees them.
  const scopes = [
    ...COMMON_SCOPES,
    workspaceType === 'shared' ? 'members' : 'investments',
  ] as const;

  return (
    <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
      <Column spacing={{ xs: 1, sm: 1.5 }}>
        <Row
          spacing={1}
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          useFlexGap
        >
          <Typography variant="body2" fontWeight={600}>
            {t('consent.accessIntro')}
          </Typography>
          <Chip
            size="small"
            color="success"
            variant="outlined"
            icon={<VisibilityOutlinedIcon />}
            label={t('consent.readOnlyBadge')}
            sx={theme => ({ color: getStatusTextColor(theme, 'success') })}
          />
        </Row>
        <Column component="ul" sx={getScopeGridStyle()}>
          {scopes.map(scope => (
            <Typography key={scope} component="li" variant="body2">
              {t(`consent.scopes.${scope}`)}
            </Typography>
          ))}
        </Column>
        <Divider />
        {children}
      </Column>
    </Paper>
  );
};

export default McpScopeList;
