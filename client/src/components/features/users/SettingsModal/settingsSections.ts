import { SvgIconComponent } from '@mui/icons-material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import TuneIcon from '@mui/icons-material/Tune';

import { SettingsDestination, SettingsTabKey } from '@/components/features/users/SettingsModal/types';
import { ROUTES } from '@/constants/Routes';
import { isAndroidDevice, isIosDevice } from '@/utils/device';

export interface SettingsSectionConfig {
  key: SettingsTabKey;
  slug: string;
  labelKey: string;
  icon: SvgIconComponent;
}

const general: SettingsSectionConfig = {
  key: 'general',
  slug: '',
  labelKey: 'settingsModal.tabs.general',
  icon: TuneIcon,
};

const household: SettingsSectionConfig = {
  key: 'sharedHousehold',
  slug: 'household',
  labelKey: 'settingsModal.tabs.sharedHousehold',
  icon: HomeOutlinedIcon,
};

const applePay: SettingsSectionConfig = {
  key: 'applePay',
  slug: 'apple-pay',
  labelKey: 'settingsModal.tabs.applePay',
  icon: PhoneIphoneIcon,
};

const googlePay: SettingsSectionConfig = {
  key: 'googlePay',
  slug: 'google-wallet',
  labelKey: 'settingsModal.tabs.googlePay',
  icon: PhoneAndroidIcon,
};

const connectedApps: SettingsSectionConfig = {
  key: 'connectedApps',
  slug: 'connected-apps',
  labelKey: 'settingsModal.tabs.connectedApps',
  icon: LinkOutlinedIcon,
};

export const PASSWORD_SLUG = 'password';

// UA gating is convenience-only (show the relevant section per device), not a security
// boundary — the shortcut token auth is the real gate on the ingest endpoints.
export const getSettingsSections = () => [
  general,
  household,
  ...(isIosDevice() ? [applePay] : []),
  ...(isAndroidDevice() ? [googlePay] : []),
  connectedApps,
];

export const getSettingsPath = (destination: SettingsDestination) => {
  const slug =
    destination === 'password'
      ? PASSWORD_SLUG
      : getSettingsSections().find(section => section.key === destination)?.slug;

  return slug ? `${ROUTES.SETTINGS_URL}/${slug}` : ROUTES.SETTINGS_URL;
};
