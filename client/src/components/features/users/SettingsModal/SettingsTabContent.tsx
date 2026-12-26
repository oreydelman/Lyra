import AndroidAppTokenSection from '@/components/features/users/SettingsModal/AndroidAppTokenSection';
import ApplePayShortcutSection from '@/components/features/users/SettingsModal/ApplePayShortcutSection';
import ConnectedAppsSection from '@/components/features/users/SettingsModal/ConnectedAppsSection';
import GooglePayShortcutSection from '@/components/features/users/SettingsModal/GooglePayShortcutSection';
import SharedHouseholdTab from '@/components/features/users/SettingsModal/SharedHouseholdTab';
import { SettingsTabKey } from '@/components/features/users/SettingsModal/types';

const SettingsTabContent = ({ activeTab }: { activeTab: Exclude<SettingsTabKey, 'general'> }) => {
  switch (activeTab) {
    case 'sharedHousehold':
      return <SharedHouseholdTab />;
    case 'applePay':
      return <ApplePayShortcutSection />;
    case 'googlePay':
      return (
        <>
          <GooglePayShortcutSection />
          <AndroidAppTokenSection />
        </>
      );
    case 'connectedApps':
      return <ConnectedAppsSection />;
  }
};

export default SettingsTabContent;
