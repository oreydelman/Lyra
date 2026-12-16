import { AppThemeProvider } from '@oreydelman/myui/theme';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { COLOR_MODE_STORAGE_KEY, lyraThemeOptions } from '@/theme/lyraThemeOptions';

interface LyraThemeProviderProps {
  children: ReactNode;
}

const LyraThemeProvider = ({ children }: LyraThemeProviderProps) => {
  const { i18n } = useTranslation();

  return (
    <AppThemeProvider
      direction={i18n.dir()}
      lang={i18n.language}
      storageKey={COLOR_MODE_STORAGE_KEY}
      themeOptions={lyraThemeOptions}
    >
      {children}
    </AppThemeProvider>
  );
};

export default LyraThemeProvider;
