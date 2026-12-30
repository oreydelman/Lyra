import { useQueryClient } from '@tanstack/react-query';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { flushPendingDeletes } from '@/hooks/common/pendingDeleteRegistry';
import { useFetch } from '@/hooks/common/useFetch';
import { useApiMutation } from '@/hooks/useApiMutation';
import { UserDto } from '@/types/User';

interface GoogleSession {
  token: string;
  user: UserDto;
  showTerms: boolean;
}

interface AuthContextValue {
  user: UserDto | null;
  isLoadingUser: boolean;
  token: string | null;
  loginWithGoogle: (googleToken: string) => Promise<GoogleSession>;
  startSession: (session: { token: string; user: UserDto }) => void;
  logout: () => void;
  updateUser: (user: UserDto) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(
    () =>
      !!localStorage.getItem('token') || import.meta.env.VITE_DEV_AUTH_BYPASS === 'true',
  );
  const queryClient = useQueryClient();

  const prefetchOverviewQueries = () =>
    Promise.all([
      queryClient.prefetchQuery({
        queryKey: queryKeys.accounts(),
        queryFn: () => api.get(API_ROUTES.ACCOUNTS).then(r => r.data),
      }),
      queryClient.prefetchQuery({
        queryKey: queryKeys.paymentMethods(),
        queryFn: () => api.get(API_ROUTES.PAYMENT_METHODS).then(r => r.data),
      }),
      queryClient.prefetchQuery({
        queryKey: queryKeys.transactionsCount(),
        queryFn: () => api.get(`${API_ROUTES.TRANSACTIONS}/count`).then(r => r.data),
      }),
    ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');

    if (
      storedUser &&
      storedToken &&
      storedUser !== 'undefined' &&
      storedToken !== 'undefined' &&
      storedUser !== 'null' &&
      storedToken !== 'null'
    ) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
      } catch {
        // Invalid JSON in localStorage, treat as unauthenticated
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setIsLoadingUser(false);
      }
    } else {
      setIsLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    if (import.meta.env.VITE_DEV_AUTH_BYPASS !== 'true') {
      return;
    }

    if (localStorage.getItem('token')) {
      return;
    }

    api
      .post<{ token: string; user: UserDto }>(API_ROUTES.AUTH.DEV_LOGIN)
      .then(({ data }) => {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        prefetchOverviewQueries().finally(() => setIsLoadingUser(false));
      })
      .catch(() => setIsLoadingUser(false));
  }, []);

  useFetch<UserDto>({
    url: API_ROUTES.AUTH.ME,
    queryKey: queryKeys.user(),
    enabled: !!token,
    onSuccess: data => {
      setUser(data);
      localStorage.setItem('user', JSON.stringify(data));
      prefetchOverviewQueries().finally(() => setIsLoadingUser(false));
    },
    onError: error => {
      if (error?.status === 401 || error?.status === 404) {
        logout();
      }
      setIsLoadingUser(false);
    },
  });

  const loginMutation = useApiMutation<GoogleSession, { token: string }>({
    method: 'post',
    url: API_ROUTES.AUTH.GOOGLE_LOGIN,
    options: {
      onSuccess: ({ token: jwtToken, user }) => {
        // Validate: both token and user must be provided and not undefined/null
        if (!jwtToken || !user) {
          logout();
          return;
        }

        setUser(user);
        setToken(jwtToken);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', jwtToken);
      },
    },
  });

  // Email and password sign-ins land here with the same token Google sign-in returns.
  const startSession = ({ token: jwtToken, user: signedInUser }: { token: string; user: UserDto }) => {
    setUser(signedInUser);
    setToken(jwtToken);
    localStorage.setItem('user', JSON.stringify(signedInUser));
    localStorage.setItem('token', jwtToken);
  };

  const loginWithGoogle = (googleToken: string) =>
    loginMutation.mutateAsync({ token: googleToken });

  const clearSession = () => {
    queryClient.clear();
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  // A delete still in its undo window needs the token, so it is sent before the session is cleared.
  const logout = () => void flushPendingDeletes().finally(clearSession);

  const updateUser = (updatedUser: UserDto) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoadingUser, token, loginWithGoogle, startSession, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return ctx;
};
