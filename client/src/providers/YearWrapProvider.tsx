import type { ReadyWrap, YearWrapEntry } from '@lyra/shared';
import { createContext, ReactNode, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import { ROUTES } from '@/constants/Routes';
import { useYearWrapTracking } from '@/hooks/analytics/useYearWrapTracking';
import { useLoadYearWrap } from '@/hooks/entities/useYearWrap';
import { useSnackbar } from '@/providers/SnackbarProvider';

interface OpenedWrap {
  wrap: ReadyWrap;
  entry: YearWrapEntry;
}

type OpenYearWrap = (year: number, entry: YearWrapEntry) => Promise<void>;

const YearWrapContext = createContext<OpenYearWrap | undefined>(undefined);

// The player lives here because the bell's panel closes when the wrap opens.
export const YearWrapProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation('yearWrap');
  const { alertError } = useSnackbar();
  const navigate = useNavigate();
  const loadYearWrap = useLoadYearWrap();
  const trackYearWrap = useYearWrapTracking();
  const [opened, setOpened] = useState<OpenedWrap | null>(null);

  const openYearWrap = (year: number, entry: YearWrapEntry) =>
    loadYearWrap(year).then(
      loaded => {
        if (loaded.kind === 'ready') {
          setOpened({ wrap: loaded, entry });
          trackYearWrap('opened', entry);
        } else {
          navigate(ROUTES.YEAR_WRAP_URL);
        }
      },
      () => alertError(t('app.failed'))
    );

  return (
    <YearWrapContext.Provider value={openYearWrap}>
      {children}
      {opened && (
        <WrapPlayer
          wrap={opened.wrap}
          isOpen
          close={() => setOpened(null)}
          reportStep={step => trackYearWrap(step, opened.entry)}
        />
      )}
    </YearWrapContext.Provider>
  );
};

export const useOpenYearWrap = () => {
  const openYearWrap = useContext(YearWrapContext);

  if (!openYearWrap) {
    throw new Error('useOpenYearWrap must be used within YearWrapProvider');
  }

  return openYearWrap;
};
