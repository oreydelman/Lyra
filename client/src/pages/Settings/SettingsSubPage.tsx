import { ScrollableColumn } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';

import {
  getSettingsSections,
  PASSWORD_SLUG,
} from '@/components/features/users/SettingsModal/settingsSections';
import SettingsTabContent from '@/components/features/users/SettingsModal/SettingsTabContent';
import { ROUTES } from '@/constants/Routes';
import PasswordPage from '@/pages/Settings/PasswordPage';
import SettingsPageFrame from '@/pages/Settings/SettingsPageFrame';
import { useGoBack } from '@/pages/Settings/useGoBack';

const SettingsSubPage = () => {
  const { t } = useTranslation('user');
  const { section: slug } = useParams();
  const goBack = useGoBack(ROUTES.SETTINGS_URL);
  const section = getSettingsSections().find(candidate => candidate.slug === slug);

  if (slug === PASSWORD_SLUG) {
    return <PasswordPage goBack={goBack} />;
  }

  if (!section || section.key === 'general') {
    return <Navigate to={ROUTES.SETTINGS_URL} replace />;
  }

  return (
    <SettingsPageFrame title={t(section.labelKey)} goBack={goBack}>
      <ScrollableColumn sx={{ flex: 1, minHeight: 0, pt: 2, pb: 2, pl: 2, pr: 2 }}>
        <SettingsTabContent activeTab={section.key} />
      </ScrollableColumn>
    </SettingsPageFrame>
  );
};

export default SettingsSubPage;
