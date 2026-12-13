import { USER_ROLES } from '@lyra/shared';
import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import LyraDialog, { BaseDialogProps } from '@/components/dialogs/LyraDialog';
import Column from '@/components/shared/layout/containers/Column';
import Row from '@/components/shared/layout/containers/Row';
import { useAuth } from '@/providers/AuthProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { AdminUserDto } from '@/types/Admin';

import ChangeUserRoleConfirmDialog from './ChangeUserRoleConfirmDialog';
import { useAdminUserSummary } from './useAdminUserSummary';
import { useChangeUserPremium } from './useChangeUserPremium';
import UserActivityPills from './UserActivityPills';
import UserPreviewHeader from './UserPreviewHeader';
import UserSetupProgress from './UserSetupProgress';
import UserStorageUsage from './UserStorageUsage';

interface UserPreviewDialogProps extends BaseDialogProps {
  user: AdminUserDto | null;
}

const UserPreviewDialog = ({ isOpen, closeDialog, user }: UserPreviewDialogProps) => {
  const { t } = useTranslation('admin');
  const { user: currentUser } = useAuth();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { alertError } = useSnackbar();
  const { data: summary } = useAdminUserSummary(isOpen ? user?.id : undefined);
  const changePremium = useChangeUserPremium({
    userId: user?.id ?? '',
    onError: () => alertError(t('userPreview.premiumError')),
  });

  if (!user) {
    return null;
  }

  const isAdmin = user.role === USER_ROLES.ADMIN;
  const isOwnCard = currentUser?._id === user.id;

  const openRoleConfirmation = () => setIsConfirmOpen(true);
  const closeRoleConfirmation = () => setIsConfirmOpen(false);
  const togglePremium = () => changePremium.mutate({ isPremium: !user.isPremium });

  return (
    <>
      <LyraDialog
        isOpen={isOpen}
        closeDialog={closeDialog}
        title={t('userPreview.title')}
        maxWidth="sm"
      >
        <DialogContent>
          <Column spacing={2.5}>
            <UserPreviewHeader user={user} />
            <UserActivityPills summary={summary} />
            {summary && (user.isPremium || summary.storageBytes > 0) && (
              <UserStorageUsage usedBytes={summary.storageBytes} />
            )}
            <UserSetupProgress user={user} summary={summary} />

            {isOwnCard && (
              <Typography variant="caption" color="text.secondary">
                {t('userPreview.ownRole')}
              </Typography>
            )}
          </Column>
        </DialogContent>
        <DialogActions>
          <Row spacing={1} sx={{ px: 2, pb: 1 }}>
            {!isOwnCard && (
              <Button
                variant={isAdmin ? 'outlined' : 'contained'}
                color={isAdmin ? 'error' : 'primary'}
                onClick={openRoleConfirmation}
              >
                {t(isAdmin ? 'userPreview.removeAdmin' : 'userPreview.makeAdmin')}
              </Button>
            )}
            <Button variant="outlined" disabled={changePremium.isPending} onClick={togglePremium}>
              {t(user.isPremium ? 'userPreview.removePremium' : 'userPreview.grantPremium')}
            </Button>
            <Button variant="outlined" color="inherit" onClick={closeDialog}>
              {t('userPreview.close')}
            </Button>
          </Row>
        </DialogActions>
      </LyraDialog>

      <ChangeUserRoleConfirmDialog
        isOpen={isConfirmOpen}
        closeDialog={closeRoleConfirmation}
        user={user}
      />
    </>
  );
};

export default UserPreviewDialog;
