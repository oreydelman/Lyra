import type { ReadyWrap } from '@lyra/shared';
import { createContext, ReactNode, useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import WrapPlayer from '@/components/features/yearWrap/WrapPlayer';
import { ROUTES } from '@/constants/Routes';
import { useLoadYearWrap } from '@/hooks/entities/useYearWrap';
import { useSnackbar } from '@/providers/SnackbarProvider';

type OpenYearWrap = (year: number) => Promise<void>;

const YearWrapContext = createContext<OpenYearWrap | undefined>(undefined);

// The player lives here because the bell's panel closes when the wrap opens.
export const YearWrapProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useTranslation('yearWrap');
  const { alertError } = useSnackbar();
  const navigate = useNavigate();
  const loadYearWrap = useLoadYearWrap();
  const [wrap, setWrap] = useState<ReadyWrap | null>(null);

  const openYearWrap = (year: number) =>
    loadYearWrap(year).then(
      loaded => {
        if (loaded.kind === 'ready') {
          setWrap(loaded);
        } else {
          navigate(ROUTES.YEAR_WRAP_URL);
        }
      },
      () => alertError(t('app.failed'))
    );

  return (
    <YearWrapContext.Provider value={openYearWrap}>
      {children}
      {wrap && <WrapPlayer wrap={wrap} isOpen close={() => setWrap(null)} />}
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
