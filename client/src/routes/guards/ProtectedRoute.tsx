import { ReactElement } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';
import { buildAuthUrl, isSafeInternalPath } from '@/utils/authUrls';
import { isAdmin } from '@/utils/env';

interface GuardProps {
  children: ReactElement;
}

export const RequireAuth = ({ children }: GuardProps): ReactElement => {
  const { user } = useAuth();
  const { pathname, search } = useLocation();

  if (!user) {
    return <Navigate to={buildAuthUrl(ROUTES.LOGIN_URL, pathname + search)} />;
  }

  return children;
};

export const RequireAdmin = ({ children }: GuardProps): ReactElement => {
  const { user } = useAuth();

  if (!isAdmin(user)) {
    return <Navigate to={ROUTES.OVERVIEW_URL} replace />;
  }

  return children;
};

export const RequireGuest = ({ children }: GuardProps): ReactElement => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  if (user) {
    const nextParam = searchParams.get('next');
    const target = isSafeInternalPath(nextParam) ? nextParam : ROUTES.OVERVIEW_URL;

    return <Navigate to={target} replace />;
  }

  return children;
};
