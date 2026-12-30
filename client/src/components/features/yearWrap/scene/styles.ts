import type { SxProps, Theme } from '@mui/material/styles';

import { BESIDE_QUERY, WRAP_COLORS } from '@/components/features/yearWrap/styles';

export const getCanvasStyle = (isInPage: boolean, isRtl: boolean): SxProps<Theme> => {
  // Written as an angle because the RTL plugin does not mirror gradients.
  const fade = `linear-gradient(${isRtl ? 270 : 90}deg, ${
    isInPage ? 'transparent 42%, #000 58%, #000 88%, transparent' : 'transparent 34%, #000 50%'
  })`;

  return {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    [`@media ${BESIDE_QUERY}`]: { maskImage: fade, WebkitMaskImage: fade },
  };
};

export const getLabelsStyle =
  (): SxProps<Theme> =>
  ({ palette }) => ({
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    transition: 'opacity 0.4s',
    '& span': {
      position: 'absolute',
      top: 0,
      fontSize: 14,
      fontWeight: 600,
      color: palette.mode === 'dark' ? WRAP_COLORS.quiet : palette.text.secondary,
    },
    '& [data-top="true"]': {
      color: palette.mode === 'dark' ? WRAP_COLORS.fact : palette.text.primary,
    },
  });

export const getChipStyle = (isShown: boolean): SxProps<Theme> => ({
  position: 'absolute',
  top: 0,
  zIndex: 1,
  maxWidth: 'calc(100% - 24px)',
  pointerEvents: 'none',
  opacity: isShown ? 1 : 0,
  transition: 'opacity 0.2s',
  px: 1.75,
  py: 1,
  borderRadius: '14px',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  backgroundColor: `${WRAP_COLORS.panel}F2`,
  border: '1px solid #4a4468',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
});

export const getStemStyle = (): SxProps<Theme> => ({
  position: 'absolute',
  top: '100%',
  width: '1px',
  height: 'var(--stem, 0)',
  backgroundColor: '#ffe6b4aa',
});

export const getChipTitleStyle = (): SxProps<Theme> => ({
  color: WRAP_COLORS.title,
  fontSize: '1rem',
  fontWeight: 700,
  lineHeight: 1.4,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

export const getChipFactsStyle = (): SxProps<Theme> => ({
  justifyContent: 'center',
  gap: 1.5,
  color: WRAP_COLORS.fact,
  fontSize: '0.95rem',
  fontWeight: 600,
  lineHeight: 1.4,
});
