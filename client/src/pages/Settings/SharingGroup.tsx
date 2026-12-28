import { IconFrame } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SettingsRow from '@/components/features/users/SettingsModal/SettingsRow';
import {
  getSettingsPath,
  getSettingsSections,
} from '@/components/features/users/SettingsModal/settingsSections';

const SharingGroup = () => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();
  const sections = getSettingsSections().filter(section => section.key !== 'general');

  return (
    <SettingsGroup title={t('settingsModal.sharing')}>
      {sections.map(section => (
        <SettingsRow
          key={section.key}
          icon={<IconFrame icon={section.icon} />}
          label={t(section.labelKey)}
          helper={section.helperKey && t(section.helperKey)}
          onClick={() => navigate(getSettingsPath(section.key))}
        />
      ))}
    </SettingsGroup>
  );
};

export default SharingGroup;
