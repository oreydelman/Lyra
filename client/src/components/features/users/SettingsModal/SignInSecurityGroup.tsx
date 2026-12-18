import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { Avatar, Button, Chip } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import GoogleGlyph from '@/components/features/auth/GoogleGlyph';
import SetPasswordDialog from '@/components/features/users/SettingsModal/SetPasswordDialog';
import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import Row from '@/components/shared/layout/containers/Row';
import { useOpen } from '@/hooks/common/useOpen';
import { useAuth } from '@/providers/AuthProvider';

const SignInSecurityGroup = () => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const [isDialogOpen, openDialog, closeDialog] = useOpen();
  const hasGoogle = !!user?.providers?.some(provider => provider.provider === 'google');
  const hasPassword = user?.hasPassword === true;

  return (
    <SettingsGroup title={t('settingsModal.security.title')}>
      {hasGoogle && (
        <SettingsRow label={t('settingsModal.security.google')} helper={user?.email}>
          <Row spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
            <Chip
              label={t('settingsModal.security.googleConnected')}
              color="success"
              size="small"
              variant="outlined"
            />
            <Avatar variant="rounded" sx={{ bgcolor: 'common.white', width: 36, height: 36 }}>
              <GoogleGlyph />
            </Avatar>
          </Row>
        </SettingsRow>
      )}
      <SettingsRow
        label={t('settingsModal.security.password')}
        helper={
          hasPassword
            ? t('settingsModal.security.passwordSet')
            : t('settingsModal.security.passwordNotSet')
        }
      >
        <Row spacing={1.5} alignItems="center" sx={{ flexShrink: 0 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={openDialog}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {hasPassword ? t('settingsModal.security.change') : t('settingsModal.security.set')}
          </Button>
          <IconFrame icon={KeyOutlinedIcon} />
        </Row>
      </SettingsRow>
      {isDialogOpen && (
        <SetPasswordDialog isOpen closeDialog={closeDialog} isChange={hasPassword} />
      )}
    </SettingsGroup>
  );
};

export default SignInSecurityGroup;
