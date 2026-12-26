import { Alert, Button, CircularProgress, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import McpFilesCheckbox from '@/components/features/mcp/McpFilesCheckbox';
import LyraIcon from '@/pages/Login/LyraIcon';
import McpConsentNotice from '@/pages/McpConsent/McpConsentNotice';
import McpScopeList from '@/pages/McpConsent/McpScopeList';
import McpSignedInAs from '@/pages/McpConsent/McpSignedInAs';
import McpWorkspacePicker from '@/pages/McpConsent/McpWorkspacePicker';
import { useMcpConsentDecision } from '@/pages/McpConsent/useMcpConsentDecision';
import { McpConsentRequest } from '@/types/McpConnection';
import { UserDto } from '@/types/User';

interface McpConsentDetailsProps {
  request: McpConsentRequest;
  user: UserDto;
}

const McpConsentDetails = ({ request, user }: McpConsentDetailsProps) => {
  const { t } = useTranslation('mcp');
  const decision = useMcpConsentDecision(request.requestId);

  const defaultWorkspaceId = request.workspaces.find(({ isActive }) => isActive)?.id ?? null;
  const [chosenWorkspaceId, setChosenWorkspaceId] = useState<string | null>(null);
  const workspaceId = chosenWorkspaceId ?? defaultWorkspaceId;
  const workspaceType = request.workspaces.find(({ id }) => id === workspaceId)?.type;
  const [includeFiles, setIncludeFiles] = useState(false);

  const allowAccess = () => {
    if (!workspaceId) {
      return;
    }

    decision.allow({ workspaceId, includeFiles });
  };

  if (decision.isExpired) {
    return <McpConsentNotice title={t('consent.expiredTitle')} body={t('consent.expiredBody')} />;
  }

  return (
    <Column spacing={{ xs: 2, sm: 3 }}>
      <Row spacing={1.5} alignItems="center">
        <LyraIcon size={48} />
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ flex: 1, minWidth: 0, lineHeight: 1.35, overflowWrap: 'anywhere' }}
        >
          {t('consent.title', { clientName: request.clientName })}
        </Typography>
      </Row>

      <McpScopeList workspaceType={workspaceType}>
        <McpFilesCheckbox
          isChecked={includeFiles}
          setIsChecked={setIncludeFiles}
          disabled={decision.isSubmitting}
        />
      </McpScopeList>

      <McpWorkspacePicker
        workspaces={request.workspaces}
        selectedWorkspaceId={workspaceId}
        selectWorkspace={setChosenWorkspaceId}
        disabled={decision.isSubmitting}
      />

      <McpSignedInAs user={user} />

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textAlign: 'center', overflowWrap: 'anywhere' }}
      >
        {t('consent.redirectNotice', { host: request.redirectHost })}
      </Typography>

      {decision.hasError && <Alert severity="error">{t('consent.actionError')}</Alert>}

      <Row spacing={1.5}>
        <Button
          variant="outlined"
          size="large"
          onClick={decision.reject}
          disabled={decision.isSubmitting}
          sx={{ flex: 1, borderRadius: 2 }}
        >
          {decision.isDenying ? <CircularProgress size={22} color="inherit" /> : t('consent.deny')}
        </Button>
        <Button
          variant="contained"
          size="large"
          onClick={allowAccess}
          disabled={!workspaceId || decision.isSubmitting}
          sx={{ flex: 2, borderRadius: 2 }}
        >
          {decision.isApproving ? (
            <CircularProgress size={22} color="inherit" />
          ) : (
            t('consent.allow')
          )}
        </Button>
      </Row>
    </Column>
  );
};

export default McpConsentDetails;
