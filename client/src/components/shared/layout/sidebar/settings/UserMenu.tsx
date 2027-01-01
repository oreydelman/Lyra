import { getWrapSeason } from '@lyra/shared';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import { useSidebar } from '@oreydelman/myui/shell';
import { AccountMenu } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import HelpModal from '@/components/features/users/HelpModal';
import LegalModal from '@/components/legal/LegalModal';
import { useOpen } from '@/hooks/common/useOpen';
import { useAuth } from '@/providers/AuthProvider';
import { useSettingsDialog } from '@/providers/SettingsDialogProvider';
import { useOpenYearWrap } from '@/providers/YearWrapProvider';
import { getIsraelToday } from '@/utils/israelToday';

const UserMenu = () => {
  const { t } = useTranslation(['sidebar', 'user', 'yearWrap']);
  const { user, logout } = useAuth();
  const { expanded } = useSidebar();
  const { openSettings } = useSettingsDialog();
  const openYearWrap = useOpenYearWrap();
  const [isHelpOpen, openHelp, closeHelp] = useOpen();
  const [isAccessibilityOpen, openAccessibility, closeAccessibility] = useOpen();

  if (!user) {
    return null;
  }

  const { year } = getWrapSeason(getIsraelToday());

  const accountActions = [
    {
      label: t('yearWrap:app.profileLink', { year }),
      icon: BarChartRoundedIcon,
      onClick: () => openYearWrap(year, 'profile'),
    },
    { label: t('settings.title'), icon: SettingsIcon, onClick: () => openSettings() },
    { label: t('settings.help'), icon: HelpOutlineIcon, onClick: openHelp },
    {
      label: t('common:legal.accessibility'),
      icon: AccessibilityNewIcon,
      onClick: openAccessibility,
    },
    {
      label: t('actions.logout'),
      icon: LogoutIcon,
      color: 'error' as const,
      hasDivider: true,
      onClick: logout,
    },
  ];

  return (
    <>
      <AccountMenu
        name={user.name}
        badge={user.isPremium ? t('user:premium.badge') : undefined}
        email={user.email}
        photoSrc={user.picture}
        items={accountActions}
        isCompact={!expanded}
      />
      {isHelpOpen && <HelpModal isOpen={isHelpOpen} closeDialog={closeHelp} />}
      {isAccessibilityOpen && (
        <LegalModal
          isOpen={isAccessibilityOpen}
          onClose={closeAccessibility}
          type="accessibility"
        />
      )}
    </>
  );
};

export default UserMenu;
