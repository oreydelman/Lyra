import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material';

import { BESIDE_QUERY } from '@/components/features/yearWrap/styles';

const BESIDE = `@media ${BESIDE_QUERY}`;
// The bar above the page, the breadcrumbs, and a peek of what comes after.
const AROUND_HERO = 190;

export const getHeroStyle =
  (isDraggedOver: boolean): SxProps<Theme> =>
  ({ palette }) => ({
    position: 'relative',
    minHeight: `max(500px, calc(100dvh - ${AROUND_HERO}px))`,
    cursor: 'pointer',
    // Out to the edges of the screen, past the padding of the page. Doubled to win over the
    // margins that the column around it sets.
    '&&': { mx: { xs: -2, sm: -3, md: -4 } },
    px: { xs: 2, sm: 3, md: 4 },
    borderRadius: '24px',
    transition: 'background-color 0.2s',
    backgroundColor: isDraggedOver ? alpha(palette.primary.main, 0.08) : 'transparent',
    [BESIDE]: { minHeight: `clamp(460px, calc(100dvh - ${AROUND_HERO}px), 680px)` },
  });

export const getHeroToolsStyle = (): SxProps<Theme> => ({
  position: 'relative',
  alignItems: 'center',
  color: 'text.secondary',
  [BESIDE]: { width: '50%', alignSelf: 'flex-end' },
});

export const getExampleTagStyle = (): SxProps<Theme> => ({ marginInlineEnd: 'auto' });

export const getHeroWordsStyle = (): SxProps<Theme> => ({
  position: 'relative',
  marginTop: 'auto',
  alignItems: 'center',
  textAlign: 'center',
  [BESIDE]: {
    width: '46%',
    marginBottom: 'auto',
    alignItems: 'flex-start',
    textAlign: 'start',
  },
});

export const getUploadButtonStyle = (): SxProps<Theme> => ({
  width: '100%',
  minHeight: 64,
  px: 5.5,
  borderRadius: '18px',
  fontSize: '1.25rem',
  fontWeight: 700,
  '& .MuiButton-startIcon > svg': { fontSize: 30 },
  [BESIDE]: { width: 'auto' },
});

export const getResultStyle =
  (): SxProps<Theme> =>
  ({ palette }) => ({
    padding: 2,
    borderRadius: '12px',
    cursor: 'default',
    textAlign: 'start',
    backgroundColor: alpha(palette.background.paper, 0.9),
    border: `1px solid ${alpha(palette.primary.main, 0.3)}`,
  });
