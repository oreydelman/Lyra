import { RadioGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';

import McpWorkspaceOption from '@/pages/McpConsent/McpWorkspaceOption';
import McpWorkspacePickerLayout from '@/pages/McpConsent/McpWorkspacePickerLayout';
import { McpConsentWorkspace } from '@/types/McpConnection';

interface McpWorkspacePickerProps {
  workspaces: McpConsentWorkspace[];
  clientName: string;
  selectedWorkspaceId: string | null;
  selectWorkspace: (workspaceId: string) => void;
  disabled: boolean;
}

const McpWorkspacePicker = ({
  workspaces,
  clientName,
  selectedWorkspaceId,
  selectWorkspace,
  disabled,
}: McpWorkspacePickerProps) => {
  const { t } = useTranslation('mcp');

  return (
    <McpWorkspacePickerLayout
      disabled={disabled}
      helper={t('consent.workspaceHelper', { clientName })}
    >
      <RadioGroup
        value={selectedWorkspaceId ?? ''}
        onChange={(_, value) => selectWorkspace(value)}
        sx={{ gap: 1 }}
      >
        {workspaces.map(workspace => (
          <McpWorkspaceOption
            key={workspace.id}
            value={workspace.id}
            name={workspace.name}
            type={t(`consent.workspaceTypes.${workspace.type}`)}
            isSelected={selectedWorkspaceId === workspace.id}
          />
        ))}
      </RadioGroup>
    </McpWorkspacePickerLayout>
  );
};

export default McpWorkspacePicker;
