import { getTwoLineClampStyle } from '@/components/shared/management/styles';

// Below this a two-column tile is too narrow to hold the icon, name and menu on one line.
export const NARROW_PHONE = '@media (max-width: 359.95px)';

export const CATEGORY_TILE_MIN_HEIGHT = { xs: 72, md: 64 };

export const getCategoryGridStyle = () => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
  gridAutoRows: '1fr',
  gap: { xs: 1.25, md: 1.5 },
});

export const getFramelessTileStyle = () => ({
  minHeight: 56,
  borderColor: 'transparent',
  backgroundColor: 'transparent',
});

export const getUmbrellaCardStyle = () => ({
  p: 1,
  borderRadius: '20px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
});

export const getCategoryTileContentStyle = () => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  alignItems: 'center',
  columnGap: 1,
  width: '100%',
  minWidth: 0,
  [NARROW_PHONE]: { '& > :last-child': { gridColumn: 3, gridRow: 1 } },
});

export const getCategoryNameStyle = () => ({
  ...getTwoLineClampStyle(),
  fontSize: '0.9375rem',
  [NARROW_PHONE]: { gridColumn: '1 / -1', gridRow: 2, fontSize: '0.875rem' },
});
