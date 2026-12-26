import { ScrollableColumn } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import GeneralSettings from '@/components/features/users/SettingsModal/GeneralSettings';
import { getSettingsPath } from '@/components/features/users/SettingsModal/settingsSections';
import { ROUTES } from '@/constants/Routes';
import SettingsPageFrame from '@/pages/Settings/SettingsPageFrame';
import SharingGroup from '@/pages/Settings/SharingGroup';
import { useGoBack } from '@/pages/Settings/useGoBack';

const SettingsHomePage = ({ isHidden }: { isHidden: boolean }) => {
  const { t } = useTranslation('user');
  const navigate = useNavigate();
  const goBack = useGoBack(ROUTES.OVERVIEW_URL);

  return (
    <SettingsPageFrame title={t('settingsModal.title')} goBack={goBack} isHidden={isHidden}>
      <ScrollableColumn sx={{ flex: 1, minHeight: 0, pt: 2, pb: 2, pl: 2, pr: 2 }}>
        <GeneralSettings
          openPassword={() => navigate(getSettingsPath('password'))}
          sharingGroup={<SharingGroup />}
        />
      </ScrollableColumn>
    </SettingsPageFrame>
  );
};

export default SettingsHomePage;
