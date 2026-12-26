import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Button } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { downloadMyData, downloadWorkspaceData } from '@/api/users';
import ExportPickerDialog from '@/components/features/users/SettingsModal/ExportPickerDialog';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useOpen } from '@/hooks/common/useOpen';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { WorkspaceListItemDto } from '@/types/Workspace';

const YourDataRow = () => {
  const { t } = useTranslation('user');
  const { alertError } = useSnackbar();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPickerOpen, openPicker, closePicker] = useOpen();
  const { data: workspaces } = useFetch<WorkspaceListItemDto[]>({
    url: API_ROUTES.WORKSPACES,
    queryKey: queryKeys.workspaces(),
  });

  const downloadActiveWorkspaceData = async () => {
    setIsDownloading(true);

    try {
      if (workspaces && workspaces.length === 1) {
        await downloadWorkspaceData(workspaces[0].workspace._id);
      } else {
        await downloadMyData();
      }
    } catch {
      alertError(t('settingsModal.downloadDataError'));
    } finally {
      setIsDownloading(false);
    }
  };

  const startDownloadFlow = () => {
    if (workspaces && workspaces.length >= 2) {
      openPicker();

      return;
    }

    void downloadActiveWorkspaceData();
  };

  return (
    <SettingsRow
      icon={<IconFrame icon={FileDownloadOutlinedIcon} />}
      label={t('settingsModal.yourDataLabel')}
      helper={t('settingsModal.yourDataHelper')}
    >
      <Button
        variant="outlined"
        size="small"
        onClick={startDownloadFlow}
        disabled={isDownloading}
        sx={{ flexShrink: 0 }}
      >
        {t('settingsModal.downloadDataButton')}
      </Button>
      {isPickerOpen && workspaces && (
        <ExportPickerDialog
          isOpen={isPickerOpen}
          closeDialog={closePicker}
          workspaces={workspaces}
        />
      )}
    </SettingsRow>
  );
};

export default YourDataRow;
