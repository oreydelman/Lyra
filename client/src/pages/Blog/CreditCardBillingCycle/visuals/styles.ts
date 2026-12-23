import type { SxProps, Theme } from '@mui/material';
import { alpha } from '@mui/material';

import { TimelineMarker, TimelineZone } from '@/pages/Blog/CreditCardBillingCycle/visuals/types';

const TRACK_TOP = 14;
const TRACK_HEIGHT = 8;

export const getPanelStyle = () => ({
  px: 2.5,
  py: 2.5,
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '16px',
  backgroundColor: 'background.paper',
});

export const getRuleGridStyle = (): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.5,
  listStyle: 'none',
  p: 0,
  m: 0,
});

export const getRuleTileStyle = (): SxProps<Theme> => ({
  ...getPanelStyle(),
  px: 2,
  py: 1.5,
  gap: 0.25,
});

// Narrower than the panel, so a marker on the first or last day stays inside it.
export const getTimelineTrackStyle = (): SxProps<Theme> => theme => ({
  position: 'relative',
  height: 64,
  width: 'calc(100% - 64px)',
  alignSelf: 'center',
  '&::before': {
    content: '""',
    position: 'absolute',
    insetInline: 0,
    top: TRACK_TOP,
    height: TRACK_HEIGHT,
    borderRadius: '4px',
    backgroundColor: alpha(theme.palette.text.secondary, 0.16),
  },
});

export const getTimelineZoneStyle = ({ from, to, tone }: TimelineZone): SxProps<Theme> => theme => {
  const color = {
    good: theme.palette.success.main,
    risk: theme.palette.error.main,
    neutral: theme.palette.primary.main,
  }[tone];

  return {
    position: 'absolute',
    insetInlineStart: `${from}%`,
    width: `${to - from}%`,
    top: TRACK_TOP,
    display: 'flex',
    justifyContent: 'center',
    pt: `${TRACK_HEIGHT + 6}px`,
    backgroundImage: `linear-gradient(${color}, ${color})`,
    backgroundSize: `100% ${TRACK_HEIGHT}px`,
    backgroundRepeat: 'no-repeat',
  };
};

export const getMarkerStyle = (position: number): SxProps<Theme> => ({
  position: 'absolute',
  insetInlineStart: `${position}%`,
  top: 0,
  width: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0.25,
});

export const getMarkerPillStyle = (kind: TimelineMarker['kind']): SxProps<Theme> => theme => ({
  minWidth: 36,
  height: 36,
  px: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '18px',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  color: kind === 'charge' ? theme.palette.primary.contrastText : theme.palette.text.primary,
  backgroundColor:
    kind === 'charge' ? theme.palette.primary.main : theme.palette.background.default,
  border: `2px solid ${kind === 'charge' ? theme.palette.primary.main : theme.palette.success.main}`,
  boxShadow: `0 0 0 3px ${theme.palette.background.paper}`,
});

export const getCompanyRowStyle = (): SxProps<Theme> => ({
  gap: 2,
  py: 1.5,
  '&:not(:first-of-type)': { borderTop: '1px solid', borderColor: 'divider' },
});

export const getDayChipStyle = (): SxProps<Theme> => theme => ({
  minWidth: 32,
  px: 0.75,
  py: 0.5,
  borderRadius: '8px',
  textAlign: 'center',
  fontWeight: 600,
  fontSize: '0.875rem',
  color: 'text.primary',
  backgroundColor: alpha(theme.palette.primary.main, 0.14),
});

export const getBalanceBarStyle = (share: number, isHighlighted: boolean): SxProps<Theme> => theme => ({
  width: `${share * 100}%`,
  height: 12,
  borderRadius: '4px',
  backgroundColor: isHighlighted
    ? theme.palette.primary.main
    : alpha(theme.palette.primary.main, 0.32),
});
