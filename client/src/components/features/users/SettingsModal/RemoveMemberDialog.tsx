import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useRemoveMember } from '@/components/features/users/SettingsModal/hooks/useRemoveMember';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface RemoveMemberDialogProps extends BaseDialogProps {
  workspaceId: string;
  memberUserId: string;
  memberName: string;
}

const RemoveMemberDialog = ({
  isOpen,
  closeDialog,
  workspaceId,
  memberUserId,
  memberName,
}: RemoveMemberDialogProps) => {
  const { t } = useTranslation('user');
  const { alertSuccess, alertError } = useSnackbar();

  const remove = useRemoveMember({
    workspaceId,
    userId: memberUserId,
    onSuccess: () => alertSuccess(t('sharedHousehold.remove.success')),
    onError: () => alertError(t('sharedHousehold.remove.error')),
  });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('sharedHousehold.remove.confirmTitle', { name: memberName })}
      description={t('sharedHousehold.remove.confirmBody')}
      confirmLabel={t('sharedHousehold.remove.confirm')}
      cancelLabel={t('sharedHousehold.remove.cancel')}
      onConfirm={() => remove.mutateAsync()}
      isPending={remove.isPending}
    />
  );
};

export default RemoveMemberDialog;
