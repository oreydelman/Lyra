import { cleanCrashDescription, cleanCrashPage } from '@lyra/shared';
import { ErrorInfo } from 'react';

import { API_ROUTES } from '@/constants/Routes';
import { UserDto } from '@/types/User';

let hasReportedThisPageLoad = false;

// Runs above the providers, so it reads the signed-in person from storage. It uses fetch
// rather than the shared client so a failed send can never trigger a redirect on the crash screen.
export const reportAppCrash = (error: Error, info: ErrorInfo) => {
  console.error('ErrorBoundary caught an error:', error, info);

  if (hasReportedThisPageLoad) {
    return;
  }

  const token = localStorage.getItem('token');

  if (!token || readStoredUser()?.analyticsConsent !== 'accepted') {
    return;
  }

  hasReportedThisPageLoad = true;
  void sendCrash(token, {
    page: cleanCrashPage(window.location.pathname),
    description: cleanCrashDescription(`${error.name}: ${error.message}`),
  }).catch(() => {});
};

const readStoredUser = (): UserDto | null => {
  try {
    return JSON.parse(localStorage.getItem('user') ?? 'null') as UserDto | null;
  } catch {
    return null;
  }
};

const sendCrash = (token: string, body: { page: string; description: string }) =>
  fetch(`${import.meta.env.VITE_API_URL ?? ''}${API_ROUTES.ANALYTICS_APP_CRASHED}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    keepalive: true,
  });
