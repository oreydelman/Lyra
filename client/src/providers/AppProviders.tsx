import 'dayjs/locale/he';
import 'dayjs/locale/en';

import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { heIL } from '@mui/x-date-pickers/locales';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode } from 'react';

import i18n from '@/i18n';
import { AuthProvider } from '@/providers/AuthProvider';
import LyraThemeProvider from '@/providers/LyraThemeProvider';
import MyUILabelsProvider from '@/providers/MyUILabelsProvider';
import { queryClient } from '@/queryClient';

import { SnackbarProvider } from './SnackbarProvider';

interface AppProvidersProps {
  children?: ReactNode;
}

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string;

const AppProviders = ({ children }: AppProvidersProps) => (
  <QueryClientProvider client={queryClient}>
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale={i18n.language}
          localeText={
            i18n.language === 'he'
              ? heIL.components.MuiLocalizationProvider.defaultProps.localeText
              : undefined
          }
        >
          <LyraThemeProvider>
            <MyUILabelsProvider>
              <SnackbarProvider>{children}</SnackbarProvider>
            </MyUILabelsProvider>
            <ReactQueryDevtools initialIsOpen={false} />
          </LyraThemeProvider>
        </LocalizationProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  </QueryClientProvider>
);

export default AppProviders;
