import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  getSettingsSections,
  PASSWORD_SLUG,
} from '@/components/features/users/SettingsModal/settingsSections';
import { ROUTES } from '@/constants/Routes';
import { useSettingsDialog } from '@/providers/SettingsDialogProvider';

// Desktop keeps settings in a dialog, so a settings address opens it over the overview.
const DesktopSettingsRedirect = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { openSettings } = useSettingsDialog();

  useEffect(() => {
    const slug = pathname.split('/')[2] ?? '';
    const section = getSettingsSections().find(candidate => candidate.slug === slug);

    openSettings(slug === PASSWORD_SLUG ? 'password' : section?.key);
    navigate(ROUTES.OVERVIEW_URL, { replace: true });
  }, [pathname, navigate, openSettings]);

  return null;
};

export default DesktopSettingsRedirect;
