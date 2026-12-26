import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';
import { isRunningStandalone } from '@/utils/device';

interface RedirectInstalledAppProps {
  children: ReactNode;
}

// The installed app starts at the home address, and its signed-in user wants the app, not the site.
const RedirectInstalledApp = ({ children }: RedirectInstalledAppProps) => {
  const { user } = useAuth();

  if (user && isRunningStandalone()) {
    return <Navigate to={ROUTES.OVERVIEW_URL} replace />;
  }

  return <>{children}</>;
};

export default RedirectInstalledApp;
