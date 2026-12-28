import { Alert, Button, CircularProgress } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import McpFilesCheckbox from '@/components/features/mcp/McpFilesCheckbox';
import McpConsentLayout from '@/pages/McpConsent/McpConsentLayout';
import McpConsentNotice from '@/pages/McpConsent/McpConsentNotice';
import McpEditingPermission from '@/pages/McpConsent/McpEditingPermission';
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
  const [allowCategoryEditing, setAllowCategoryEditing] = useState(false);
  const names = { clientName: request.clientName };

  const allowAccess = () => {
    if (!workspaceId) {
      return;
    }

    decision.allow({ workspaceId, includeFiles, allowCategoryEditing });
  };

  if (decision.isExpired) {
    return <McpConsentNotice title={t('consent.expiredTitle')} body={t('consent.expiredBody')} />;
  }

  return (
    <McpConsentLayout
      title={t('consent.title', names)}
      scopeList={
        <McpScopeList workspaceType={workspaceType}>
          <McpFilesCheckbox
            isChecked={includeFiles}
            setIsChecked={setIncludeFiles}
            disabled={decision.isSubmitting}
          />
        </McpScopeList>
      }
      editingPermission={
        <McpEditingPermission
          label={t('consent.editing.label', names)}
          warning={t('consent.editing.warning', names)}
          isChecked={allowCategoryEditing}
          setIsChecked={setAllowCategoryEditing}
          disabled={decision.isSubmitting}
        />
      }
      workspacePicker={
        <McpWorkspacePicker
          workspaces={request.workspaces}
          selectedWorkspaceId={workspaceId}
          selectWorkspace={setChosenWorkspaceId}
          disabled={decision.isSubmitting}
        />
      }
      signedInAs={<McpSignedInAs user={user} />}
      redirectNotice={t('consent.redirectNotice', { host: request.redirectHost })}
      error={decision.hasError && <Alert severity="error">{t('consent.actionError')}</Alert>}
      actions={
        <>
          <Button
            variant="outlined"
            size="large"
            onClick={decision.reject}
            disabled={decision.isSubmitting}
            sx={{ flex: 1, borderRadius: 2 }}
          >
            {decision.isDenying ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              t('consent.deny')
            )}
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
              t(allowCategoryEditing ? 'consent.allowWithEditing' : 'consent.allowViewing')
            )}
          </Button>
        </>
      }
    />
  );
};

export default McpConsentDetails;
