import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { Switch } from '@mui/material';
import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import { useUpdateAnalyticsConsent } from '@/components/features/users/SettingsModal/hooks/useUpdateAnalyticsConsent';
import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import YourDataRow from '@/components/features/users/SettingsModal/YourDataRow';
import { useAuth } from '@/providers/AuthProvider';

const PrivacyGroup = () => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const updateConsent = useUpdateAnalyticsConsent();

  const toggleAnalyticsConsent = (accepted: boolean) => {
    updateConsent.mutate({ analyticsConsent: accepted ? 'accepted' : 'rejected' });
  };

  return (
    <SettingsGroup title={t('settingsModal.privacy')}>
      <SettingsRow
        icon={<IconFrame icon={VerifiedUserOutlinedIcon} />}
        label={t('settingsModal.analyticsLabel')}
        helper={t('settingsModal.analyticsHelper')}
      >
        <Switch
          checked={user?.analyticsConsent === 'accepted'}
          onChange={(_, checked) => toggleAnalyticsConsent(checked)}
          disabled={updateConsent.isPending}
          slotProps={{ input: { 'aria-label': t('settingsModal.analyticsLabel') } }}
          sx={{ flexShrink: 0 }}
        />
      </SettingsRow>
      <SettingsRow
        icon={<IconFrame icon={LockOutlinedIcon} />}
        label={t('settingsModal.essentialLabel')}
        helper={t('settingsModal.essentialHelper')}
      >
        <Switch
          checked
          disabled
          slotProps={{ input: { 'aria-label': t('settingsModal.essentialLabel') } }}
          sx={{ flexShrink: 0 }}
        />
      </SettingsRow>
      <YourDataRow />
    </SettingsGroup>
  );
};

export default PrivacyGroup;
