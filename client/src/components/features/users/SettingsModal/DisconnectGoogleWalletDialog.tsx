import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useDisconnectGoogleWallet } from '@/hooks/entities/useGoogleWalletConnection';
import { useSnackbar } from '@/providers/SnackbarProvider';

const DisconnectGoogleWalletDialog = ({ isOpen, closeDialog }: BaseDialogProps) => {
  const { t } = useTranslation('user');
  const { alertError } = useSnackbar();
  const disconnect = useDisconnectGoogleWallet();

  const disconnectWallet = () =>
    disconnect.mutateAsync(undefined, {
      onError: () => alertError(t('settingsModal.googleWallet.error')),
    });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('settingsModal.googleWallet.confirmTitle')}
      description={t('settingsModal.googleWallet.confirmBody')}
      confirmLabel={t('settingsModal.googleWallet.disconnect')}
      cancelLabel={t('settingsModal.googleWallet.cancel')}
      onConfirm={disconnectWallet}
      isPending={disconnect.isPending}
    />
  );
};

export default DisconnectGoogleWalletDialog;
