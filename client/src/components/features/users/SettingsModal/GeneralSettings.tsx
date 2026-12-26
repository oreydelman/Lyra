import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import CurrencySetting from '@/components/features/users/SettingsModal/CurrencySetting';
import DangerZone from '@/components/features/users/SettingsModal/DangerZone';
import GoogleWalletRow from '@/components/features/users/SettingsModal/GoogleWalletRow';
import LanguageSetting from '@/components/features/users/SettingsModal/LanguageSetting';
import PremiumSettingsGroup from '@/components/features/users/SettingsModal/PremiumSettingsGroup';
import PrivacyGroup from '@/components/features/users/SettingsModal/PrivacyGroup';
import SettingsGroup from '@/components/features/users/SettingsModal/SettingsGroup';
import SignInSecurityGroup from '@/components/features/users/SettingsModal/SignInSecurityGroup';
import { useAuth } from '@/providers/AuthProvider';

interface GeneralSettingsProps {
  openPassword: () => void;
  sharingGroup?: ReactNode;
}

const GeneralSettings = ({ openPassword, sharingGroup }: GeneralSettingsProps) => {
  const { t } = useTranslation('user');
  const { user } = useAuth();

  return (
    <Column spacing={3}>
      <SignInSecurityGroup openPassword={openPassword} />
      {sharingGroup}
      <SettingsGroup title={t('settingsModal.general')}>
        <LanguageSetting />
        <CurrencySetting />
        <GoogleWalletRow />
      </SettingsGroup>
      {user?.isPremium && <PremiumSettingsGroup />}
      <PrivacyGroup />
      <DangerZone />
    </Column>
  );
};

export default GeneralSettings;
