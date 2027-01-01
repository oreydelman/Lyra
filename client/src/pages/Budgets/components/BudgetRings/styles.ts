import { media } from '@oreydelman/myui';

export const HERO_RING = { size: 184, strokeWidth: 6 };
export const TILE_RING = { size: 68, strokeWidth: 8 };

export const getRingStyle = (size: number) => ({
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  width: size,
  height: size,
});

export const getRingArcStyle = () => ({
  fill: 'none',
  strokeLinecap: 'round',
  transition: 'stroke-dasharray 300ms ease, stroke-dashoffset 300ms ease, stroke 300ms ease',
  [media.reducedMotion]: { transition: 'none' },
});

export const getRingGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 0.5,
});

export const getTileStyle = (isSelected: boolean) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  minWidth: 0,
  px: 0.25,
  pt: 1.25,
  pb: 1,
  border: '1px solid',
  borderColor: isSelected ? 'divider' : 'transparent',
  borderRadius: '16px',
  bgcolor: isSelected ? 'background.paper' : 'transparent',
  '&.Mui-focusVisible': { bgcolor: 'action.focus' },
});
