import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { Avatar, Chip } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import GoogleGlyph from '@/components/features/auth/GoogleGlyph';
import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import { useAuth } from '@/providers/AuthProvider';

const SignInSecurityGroup = ({ openPassword }: { openPassword: () => void }) => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const hasGoogle = !!user?.providers?.some(provider => provider.provider === 'google');
  const hasPassword = user?.hasPassword === true;

  const getPasswordHint = () => {
    if (!hasGoogle) {
      return undefined;
    }

    return hasPassword
      ? t('settingsModal.security.setHint')
      : t('settingsModal.security.notSetHint');
  };

  return (
    <SettingsGroup title={t('settingsModal.security.title')}>
      {!hasGoogle && (
        <SettingsRow
          icon={<IconFrame icon={MailOutlineIcon} />}
          label={t('settingsModal.security.email')}
          email={user?.email}
        />
      )}
      {hasGoogle && (
        <SettingsRow
          icon={
            <Avatar variant="rounded" sx={{ bgcolor: 'common.white', width: 40, height: 40 }}>
              <GoogleGlyph />
            </Avatar>
          }
          label={t('settingsModal.security.google')}
          email={user?.email}
        >
          <Chip
            label={t('settingsModal.security.googleConnected')}
            color="success"
            size="small"
            variant="outlined"
          />
        </SettingsRow>
      )}
      <SettingsRow
        icon={<IconFrame icon={KeyOutlinedIcon} />}
        label={t('settingsModal.security.password')}
        helper={getPasswordHint()}
        value={
          hasPassword
            ? t('settingsModal.security.setValue')
            : t('settingsModal.security.notSetValue')
        }
        onClick={openPassword}
      />
    </SettingsGroup>
  );
};

export default SignInSecurityGroup;
