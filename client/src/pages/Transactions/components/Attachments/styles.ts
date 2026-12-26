import { SxProps, Theme } from '@mui/material';

import { isPdfShownAsFirstPage } from '@/utils/device';

export const getPreviewFrameStyle = (mime: string): SxProps<Theme> => {
  const isFirstPage = isPdfShownAsFirstPage(mime);

  return {
    width: '100%',
    height: isFirstPage ? 'auto' : '60vh',
    minHeight: isFirstPage ? undefined : 320,
    // The first page is drawn at full width, and nearly every page is A4.
    aspectRatio: isFirstPage ? '210 / 297' : undefined,
    border: 0,
    borderRadius: 1,
  };
};
