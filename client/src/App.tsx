import { ErrorBoundary, ErrorFallback } from '@oreydelman/myui/ui';
import { useLayoutEffect } from 'react';

import lyraIcon from '@/assets/lyraIconNoBg.webp';
import AndroidInstallDialog from '@/components/dialogs/AndroidInstallDialog';
import IosInstallGuideDialog from '@/components/dialogs/IosInstallGuideDialog';
import { useOnlineStatus } from '@/hooks/common/useOnlineStatus';
import MaintenancePage from '@/pages/MaintenancePage';
import OfflinePage from '@/pages/OfflinePage';
import AppProviders from '@/providers/AppProviders';
import AppRoutes from '@/routes/AppRoutes';
import { reportAppCrash } from '@/utils/reportAppCrash';

const isMaintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === 'true';

const renderCrashPage = () => <ErrorFallback icon={lyraIcon} />;

const App = () => {
  const isOnline = useOnlineStatus();

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove('lyra-hide-prerender');
    root.classList.remove('lyra-splash-light');
  }, []);

  if (isMaintenanceMode) {
    return (
      <AppProviders>
        <MaintenancePage />
      </AppProviders>
    );
  }

  if (!isOnline) {
    return (
      <AppProviders>
        <OfflinePage />
      </AppProviders>
    );
  }

  return (
    <AppProviders>
      <ErrorBoundary fallback={renderCrashPage} onError={reportAppCrash}>
        <AndroidInstallDialog />
        <IosInstallGuideDialog />
        <AppRoutes />
      </ErrorBoundary>
    </AppProviders>
  );
};

export default App;
