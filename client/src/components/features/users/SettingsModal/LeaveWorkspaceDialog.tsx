import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { Button, Typography } from '@mui/material';
import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { downloadWorkspaceData } from '@/api/users';
import { useLeaveWorkspace } from '@/components/features/users/SettingsModal/hooks/useLeaveWorkspace';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface LeaveWorkspaceDialogProps extends BaseDialogProps {
  workspaceId: string;
  workspaceName: string;
}

const LeaveWorkspaceDialog = ({
  isOpen,
  closeDialog,
  workspaceId,
  workspaceName,
}: LeaveWorkspaceDialogProps) => {
  const { t } = useTranslation('user');
  const { alertSuccess, alertError } = useSnackbar();
  const [isDownloading, setIsDownloading] = useState(false);

  const leave = useLeaveWorkspace({
    workspaceId,
    onSuccess: result =>
      alertSuccess(
        result.deleted
          ? t('sharedHousehold.leave.successDeleted')
          : t('sharedHousehold.leave.success')
      ),
    onError: () => alertError(t('sharedHousehold.leave.error')),
  });

  const downloadData = async () => {
    setIsDownloading(true);

    try {
      await downloadWorkspaceData(workspaceId);
    } catch (err) {
      console.error('Data download failed:', err);
      alertError(t('sharedHousehold.leave.exportError'));
    } finally {
      setIsDownloading(false);
    }
  };

  // The body and the export button sit 2.5 apart, wider than ConfirmDialog's description gap.
  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('sharedHousehold.leave.confirmTitle', { household: workspaceName })}
      confirmLabel={t('sharedHousehold.leave.confirm')}
      cancelLabel={t('sharedHousehold.leave.cancel')}
      onConfirm={() => leave.mutateAsync()}
      isPending={leave.isPending || isDownloading}
    >
      <Column spacing={2.5}>
        <Typography variant="body2" color="text.secondary">
          {t('sharedHousehold.leave.confirmBody')}
        </Typography>
        <Button
          variant="outlined"
          fullWidth
          startIcon={<DownloadRoundedIcon />}
          onClick={downloadData}
          disabled={leave.isPending || isDownloading}
        >
          {t('sharedHousehold.leave.exportButton')}
        </Button>
      </Column>
    </ConfirmDialog>
  );
};

export default LeaveWorkspaceDialog;
