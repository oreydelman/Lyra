import ApplePayShortcutSection from '@/components/features/users/SettingsModal/ApplePayShortcutSection';
import ConnectedAppsSection from '@/components/features/users/SettingsModal/ConnectedAppsSection';
import SharedHouseholdTab from '@/components/features/users/SettingsModal/SharedHouseholdTab';
import { SettingsTabKey } from '@/components/features/users/SettingsModal/types';

const SettingsTabContent = ({ activeTab }: { activeTab: Exclude<SettingsTabKey, 'general'> }) => {
  switch (activeTab) {
    case 'sharedHousehold':
      return <SharedHouseholdTab />;
    case 'applePay':
      return <ApplePayShortcutSection />;
    case 'connectedApps':
      return <ConnectedAppsSection />;
  }
};

export default SettingsTabContent;
