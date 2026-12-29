import type { ReadyWrap } from '@lyra/shared';
import { Dialog } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import { createAppTheme, defaultBrand } from '@oreydelman/myui/theme';
import { MouseEvent, ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import WrapStage from '@/components/features/yearWrap/player/WrapStage';
import { getDialogPaperStyle, getScrimStyle } from '@/components/features/yearWrap/styles';

interface WrapPlayerProps {
  wrap: ReadyWrap;
  isOpen: boolean;
  close: () => void;
  isExample?: boolean;
  /** For purchases that are not in the signed-in person's own currency. */
  currency?: string;
  summaryFooter?: ReactNode;
}

// Not a MyUI dialog: this is a full-screen story with no title bar and its own way of moving on.
const WrapPlayer = ({
  wrap,
  isOpen,
  close,
  isExample,
  currency,
  summaryFooter,
}: WrapPlayerProps) => {
  const { t } = useTranslation('yearWrap');
  const { direction } = useTheme();
  // The notes are printed on light paper in both color modes.
  const theme = useMemo(() => createAppTheme(defaultBrand, 'light', { direction }), [direction]);

  const closeFromOutside = (event: MouseEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) {
      close();
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Dialog
        open={isOpen}
        onClose={close}
        fullScreen
        aria-label={t('player.label')}
        slotProps={{
          paper: { sx: getDialogPaperStyle(), onClick: closeFromOutside },
          backdrop: { sx: getScrimStyle() },
        }}
      >
        <WrapStage
          wrap={wrap}
          close={close}
          isExample={isExample}
          currency={currency}
          summaryFooter={summaryFooter}
        />
      </Dialog>
    </ThemeProvider>
  );
};

export default WrapPlayer;
