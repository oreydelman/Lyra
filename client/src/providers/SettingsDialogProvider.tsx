import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import SettingsModal from '@/components/features/users/SettingsModal';
import { getSettingsPath } from '@/components/features/users/SettingsModal/settingsSections';
import { SettingsDestination } from '@/components/features/users/SettingsModal/types';
import { ROUTES } from '@/constants/Routes';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';

interface SettingsDialogContextValue {
  isSettingsOpen: boolean;
  openSettings: (destination?: SettingsDestination) => void;
}

const SettingsDialogContext = createContext<SettingsDialogContextValue | undefined>(undefined);

// Phones open a settings page and desktop opens a dialog. Both sit above the layout so other
// features (like a What's New tour) can open them on a specific section.
export const SettingsDialogProvider = ({ children }: { children: ReactNode }) => {
  const [openDestination, setOpenDestination] = useState<SettingsDestination | null>(null);
  const isSmallScreen = useIsSmallScreen();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isOnSettingsPage = pathname.startsWith(ROUTES.SETTINGS_URL);

  const value = useMemo(
    () => ({
      isSettingsOpen: openDestination !== null || isOnSettingsPage,
      openSettings: (destination: SettingsDestination = 'general') => {
        if (isSmallScreen) {
          navigate(getSettingsPath(destination));

          return;
        }

        setOpenDestination(destination);
      },
    }),
    [openDestination, isOnSettingsPage, isSmallScreen, navigate]
  );

  // A dialog left open while the screen narrows would turn into a sheet, so the page takes over.
  useEffect(() => {
    if (isSmallScreen && openDestination) {
      setOpenDestination(null);
      navigate(getSettingsPath(openDestination));
    }
  }, [isSmallScreen, openDestination, navigate]);

  const closeSettings = () => setOpenDestination(null);

  return (
    <SettingsDialogContext.Provider value={value}>
      {children}
      {openDestination && !isSmallScreen && (
        <SettingsModal
          key={openDestination}
          isOpen
          closeDialog={closeSettings}
          initialDestination={openDestination}
        />
      )}
    </SettingsDialogContext.Provider>
  );
};

export const useSettingsDialog = () => {
  const context = useContext(SettingsDialogContext);

  if (!context) {
    throw new Error('useSettingsDialog must be used within SettingsDialogProvider');
  }

  return context;
};
