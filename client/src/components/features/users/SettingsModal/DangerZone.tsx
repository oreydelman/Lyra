import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import UserDeletionDialog, {
  DeletionFeedbackPayload,
} from '@/components/features/users/UserDeletionDialog';
import { API_ROUTES } from '@/constants/Routes';
import { useOpen } from '@/hooks/common/useOpen';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';

const DangerZone = () => {
  const { t } = useTranslation('user');
  const { user, logout } = useAuth();
  const { alertSuccess, alertError } = useSnackbar();
  const [isDeletionDialogOpen, openDeletionDialog, closeDeletionDialog] = useOpen();

  const deleteUser = useApiMutation<void, { feedback: DeletionFeedbackPayload }>({
    method: 'delete',
    url: `${API_ROUTES.USERS}/${user?._id}`,
    options: {
      onError: () => {
        alertError(t('deleteDialog.error'));
      },
    },
  });

  const completeDeletion = () => {
    alertSuccess(t('deleteDialog.success'));
    logout();
  };

  return (
    <SettingsGroup title={t('settingsModal.dangerZone')}>
      <SettingsRow
        icon={<IconFrame icon={DeleteOutlineIcon} color="error" />}
        label={t('settingsModal.deleteAccount')}
        onClick={openDeletionDialog}
        isDestructive
      />
      {isDeletionDialogOpen && (
        <UserDeletionDialog
          isOpen={isDeletionDialogOpen}
          closeDialog={closeDeletionDialog}
          onConfirm={feedback => deleteUser.mutate({ feedback })}
          isDeletionError={deleteUser.isError}
          isDeletionSuccess={deleteUser.isSuccess}
          onDeletionComplete={completeDeletion}
        />
      )}
    </SettingsGroup>
  );
};

export default DangerZone;
