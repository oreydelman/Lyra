import { USER_ROLES } from '@lyra/shared';
import { type BaseDialogProps, ConfirmDialog } from '@oreydelman/myui/dialogs';
import { useTranslation } from 'react-i18next';

import { useSnackbar } from '@/providers/SnackbarProvider';
import { AdminUserDto } from '@/types/Admin';

import { useChangeUserRole } from './useChangeUserRole';

interface ChangeUserRoleConfirmDialogProps extends BaseDialogProps {
  user: AdminUserDto;
}

const ChangeUserRoleConfirmDialog = ({
  isOpen,
  closeDialog,
  user,
}: ChangeUserRoleConfirmDialogProps) => {
  const { t } = useTranslation('admin');
  const { alertSuccess, alertError } = useSnackbar();

  const isRemoving = user.role === USER_ROLES.ADMIN;
  const action = isRemoving ? 'revoke' : 'grant';

  const changeRole = useChangeUserRole({
    userId: user.id,
    onSuccess: () =>
      alertSuccess(t(`userPreview.confirm.${action}Success`, { name: user.name })),
    onError: () => alertError(t('userPreview.confirm.error')),
  });

  const submitRoleChange = () =>
    changeRole.mutateAsync({ role: isRemoving ? USER_ROLES.USER : USER_ROLES.ADMIN });

  return (
    <ConfirmDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t(`userPreview.confirm.${action}Title`, { name: user.name })}
      description={t(`userPreview.confirm.${action}Body`)}
      confirmLabel={t(`userPreview.confirm.${action}Button`)}
      cancelLabel={t('userPreview.confirm.cancel')}
      confirmColor={isRemoving ? 'error' : 'primary'}
      onConfirm={submitRoleChange}
      isPending={changeRole.isPending}
    />
  );
};

export default ChangeUserRoleConfirmDialog;
