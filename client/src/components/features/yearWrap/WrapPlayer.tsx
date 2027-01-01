import type { ReadyWrap } from '@lyra/shared';
import { Dialog } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { createAppTheme, defaultBrand } from '@oreydelman/myui/theme';
import { ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { ReportWrapStep } from '@/components/features/yearWrap/player/useReportOnce';
import WrapStage from '@/components/features/yearWrap/player/WrapStage';

interface WrapPlayerProps {
  wrap: ReadyWrap;
  isOpen: boolean;
  close: () => void;
  isExample?: boolean;
  /** For purchases that are not in the signed-in person's own currency. */
  currency?: string;
  summaryFooter?: ReactNode;
  reportStep?: ReportWrapStep;
}

// Not a MyUI dialog: this is a full-screen story with no title bar and its own way of moving on.
const WrapPlayer = ({
  wrap,
  isOpen,
  close,
  isExample,
  currency,
  summaryFooter,
  reportStep,
}: WrapPlayerProps) => {
  const { t } = useTranslation('yearWrap');
  const { direction } = useTheme();
  // The strips are lit for a dark room in both color modes.
  const theme = useMemo(() => createAppTheme(defaultBrand, 'dark', { direction }), [direction]);

  useBackLayer(isOpen, close);

  return (
    <ThemeProvider theme={theme}>
      <Dialog open={isOpen} onClose={close} fullScreen aria-label={t('player.label')}>
        <WrapStage
          wrap={wrap}
          close={close}
          isExample={isExample}
          currency={currency}
          summaryFooter={summaryFooter}
          reportStep={reportStep}
        />
      </Dialog>
    </ThemeProvider>
  );
};

export default WrapPlayer;
