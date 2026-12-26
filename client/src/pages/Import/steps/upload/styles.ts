import { alpha, keyframes, SxProps, Theme } from '@mui/material/styles';

export type UploadTone = 'idle' | 'dragging' | 'done' | 'error';

export const BOX_WIDTH = 640;
const BOX_HEIGHT = 280;
const BOX_PADDING = 24;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const reducedMotion = '@media (prefers-reduced-motion: reduce)';

export const getFadeStyle = () => ({
  animation: `${fadeIn} 250ms ease`,
  [reducedMotion]: { animation: 'none' },
});

export const getUploadBoxStyle = (
  tone: UploadTone,
  contentHeight: number | null,
  isSmallScreen: boolean
): SxProps<Theme> => {
  const borderColor = ({ palette }: Theme) =>
    ({
      idle: alpha(palette.primary.main, 0.4),
      dragging: palette.primary.main,
      done: alpha(palette.success.main, 0.5),
      error: alpha(palette.error.main, 0.6),
    })[tone];

  const borderStyle = isSmallScreen || tone === 'done' ? 'solid' : 'dashed';

  return {
    width: '100%',
    flexShrink: 0,
    boxSizing: 'border-box',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    textAlign: 'center',
    p: `${BOX_PADDING}px`,
    height:
      contentHeight === null
        ? 'auto'
        : Math.max(BOX_HEIGHT, contentHeight + BOX_PADDING * 2 + 4),
    minHeight: BOX_HEIGHT,
    borderRadius: '20px',
    border: theme => `${isSmallScreen ? 1 : 2}px ${borderStyle} ${borderColor(theme)}`,
    bgcolor: theme =>
      tone === 'dragging' ? alpha(theme.palette.primary.main, 0.12) : 'background.paper',
    cursor: tone === 'done' ? 'default' : 'pointer',
    transition: 'height 250ms ease, background-color 250ms, border-color 250ms',
    [reducedMotion]: { transition: 'none' },
  };
};

export const getFileTileStyle = (isFront: boolean, isLifted: boolean): SxProps<Theme> => ({
  width: isFront ? 72 : 64,
  height: isFront ? 88 : 82,
  alignItems: 'center',
  justifyContent: isFront ? 'space-between' : 'flex-end',
  py: 1.25,
  borderRadius: '10px',
  border: '1px solid',
  borderColor: isFront ? 'primary.main' : 'divider',
  color: isFront ? 'primary.main' : 'text.secondary',
  bgcolor: theme =>
    isFront
      ? alpha(theme.palette.primary.main, 0.16)
      : alpha(theme.palette.text.primary, 0.05),
  position: 'relative',
  zIndex: isFront ? 1 : 0,
  transform: `rotate(${isFront ? -5 : 9}deg) translateY(${isLifted ? -8 : 0}px)`,
  transition: 'transform 250ms ease',
  [reducedMotion]: { transition: 'none' },
});

export const getTitleStyle = (): SxProps<Theme> => ({
  fontSize: '1.6rem',
  fontWeight: 700,
  lineHeight: 1.3,
});

export const getPickButtonStyle = (): SxProps<Theme> => ({
  minWidth: 148,
  height: 52,
  px: 5,
  fontSize: '1rem',
  fontWeight: 700,
});

export const getReadingBarStyle = (): SxProps<Theme> => ({
  width: 200,
  height: 4,
  borderRadius: 2,
  [reducedMotion]: {
    '& .MuiLinearProgress-bar': { animation: 'none', width: '40%', left: '30%' },
    '& .MuiLinearProgress-bar2Indeterminate': { display: 'none' },
  },
});
