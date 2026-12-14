import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import { AccountMenu } from '@oreydelman/myui/ui';
import { useTranslation } from 'react-i18next';

import HelpModal from '@/components/features/users/HelpModal';
import LegalModal from '@/components/legal/LegalModal';
import { useSidebar } from '@/components/shared/layout/sidebar/SidebarContext';
import { useOpen } from '@/hooks/common/useOpen';
import { useAuth } from '@/providers/AuthProvider';
import { useSettingsDialog } from '@/providers/SettingsDialogProvider';

const UserMenu = () => {
  const { t } = useTranslation(['sidebar', 'user']);
  const { user, logout } = useAuth();
  const { expanded } = useSidebar();
  const { openSettings } = useSettingsDialog();
  const [isHelpOpen, openHelp, closeHelp] = useOpen();
  const [isAccessibilityOpen, openAccessibility, closeAccessibility] = useOpen();

  if (!user) {
    return null;
  }

  const accountActions = [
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
