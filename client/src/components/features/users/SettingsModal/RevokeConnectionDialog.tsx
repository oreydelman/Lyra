import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useRevokeMcpConnection } from '@/hooks/entities/useMcpConnections';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { McpConnection } from '@/types/McpConnection';

interface RevokeConnectionDialogProps extends BaseDialogProps {
  connection: McpConnection;
}

const RevokeConnectionDialog = ({
  isOpen,
  closeDialog,
  connection,
}: RevokeConnectionDialogProps) => {
  const { t } = useTranslation('mcp');
  const { alertSuccess, alertError } = useSnackbar();
  const revoke = useRevokeMcpConnection();

  const revokeConnection = () =>
    revoke.mutateAsync(connection.id, {
      onSuccess: () => alertSuccess(t('connectedApps.revokeDialog.success')),
      onError: () => alertError(t('connectedApps.revokeDialog.error')),
    });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('connectedApps.revokeDialog.title', { name: connection.name })}
      description={t('connectedApps.revokeDialog.body', { name: connection.name })}
      confirmLabel={t('connectedApps.revokeDialog.confirm')}
      cancelLabel={t('connectedApps.revokeDialog.cancel')}
      onConfirm={revokeConnection}
      isPending={revoke.isPending}
    />
  );
};

export default RevokeConnectionDialog;
