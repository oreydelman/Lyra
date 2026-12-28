import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Typography } from '@mui/material';
import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { McpConnection } from '@/types/McpConnection';

interface AllowEditingDialogProps extends BaseDialogProps {
  connection: McpConnection;
  allowEditing: () => Promise<unknown>;
  isPending: boolean;
}

const AllowEditingDialog = ({
  isOpen,
  closeDialog,
  connection,
  allowEditing,
  isPending,
}: AllowEditingDialogProps) => {
  const { t } = useTranslation('mcp');

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('connectedApps.editing.dialog.title', { name: connection.name })}
      description={t('connectedApps.editing.dialog.body', { household: connection.workspaceName })}
      confirmLabel={t('connectedApps.editing.dialog.confirm')}
      cancelLabel={t('connectedApps.editing.dialog.cancel')}
      confirmColor="primary"
      onConfirm={allowEditing}
      isPending={isPending}
    >
      {connection.mayNeedReconnect && (
        <Row
          spacing={1}
          alignItems="flex-start"
          sx={{ pt: 1.5, borderTop: 1, borderColor: 'divider', color: 'text.secondary' }}
        >
          <InfoOutlinedIcon sx={{ fontSize: 18, mt: 0.25 }} />
          <Typography variant="body2">
            {t('connectedApps.editing.dialog.reconnect', { name: connection.name })}
          </Typography>
        </Row>
      )}
    </ConfirmDialog>
  );
};

export default AllowEditingDialog;
