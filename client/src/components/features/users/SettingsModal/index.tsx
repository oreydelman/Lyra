import { type BaseDialogProps, SettingsDialog } from '@oreydelman/myui/dialogs';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import DesktopGeneralSection from '@/components/features/users/SettingsModal/DesktopGeneralSection';
import { getSettingsSections } from '@/components/features/users/SettingsModal/settingsSections';
import SettingsTabContent from '@/components/features/users/SettingsModal/SettingsTabContent';
import { SettingsDestination } from '@/components/features/users/SettingsModal/types';

interface SettingsModalProps extends BaseDialogProps {
  initialDestination?: SettingsDestination;
}

const SettingsModal = ({
  isOpen,
  closeDialog,
  initialDestination = 'general',
}: SettingsModalProps) => {
  const { t } = useTranslation('user');
  const [isPasswordOpen, setIsPasswordOpen] = useState(initialDestination === 'password');

  const sections = getSettingsSections().map(({ key, labelKey, icon }) => ({
    id: key,
    label: t(labelKey),
    icon,
    content:
      key === 'general' ? (
        <DesktopGeneralSection
          isPasswordOpen={isPasswordOpen}
          setIsPasswordOpen={setIsPasswordOpen}
        />
      ) : (
        <SettingsTabContent activeTab={key} />
      ),
  }));

  return (
    <SettingsDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={t('settingsModal.title')}
      sections={sections}
      initialSection={initialDestination === 'password' ? 'general' : initialDestination}
    />
  );
};

export default SettingsModal;
