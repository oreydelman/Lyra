import { Column } from '@oreydelman/myui/layout';
import { useOutlet } from 'react-router-dom';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import DesktopSettingsRedirect from '@/pages/Settings/DesktopSettingsRedirect';
import SettingsHomePage from '@/pages/Settings/SettingsHomePage';
import { getSettingsScreenStyle, getSettingsSubPageStyle } from '@/pages/Settings/styles';

const Settings = () => {
  const isSmallScreen = useIsSmallScreen();
  const subPage = useOutlet();

  if (!isSmallScreen) {
    return <DesktopSettingsRedirect />;
  }

  return (
    <Column sx={getSettingsScreenStyle()}>
      {/* The list stays mounted under a sub page, so going back keeps its scroll position. */}
      <SettingsHomePage isHidden={!!subPage} />
      {subPage && <Column sx={getSettingsSubPageStyle()}>{subPage}</Column>}
    </Column>
  );
};

export default Settings;
