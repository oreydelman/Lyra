import { Box } from '@mui/material';

import { DEMO_EVENTS } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import { type HeroNodeBinders } from '@/pages/Home/HeroSection/HeroPhone/heroNodes';
import {
  getFlightLayerStyle,
  getFlyingCardStyle,
  getFlyingGlassStyle,
  getFlyingSolidStyle,
} from '@/pages/Home/HeroSection/HeroPhone/styles';
import TransactionRow from '@/pages/Home/HeroSection/HeroPhone/TransactionRow';

interface FlyingNotificationsProps {
  binders: HeroNodeBinders;
  isRtl: boolean;
}

// Every card is always mounted and hidden: the playback only moves and reveals them, so a
// flight never waits on a React render. The layer is LTR so a card's x matches the geometry
// in both languages; `dir` is an attribute because the RTL style plugin flips CSS `direction`.
const FlyingNotifications = ({ binders, isRtl }: FlyingNotificationsProps) => (
  <Box aria-hidden="true" dir="ltr" sx={getFlightLayerStyle}>
    {DEMO_EVENTS.map((event, index) => (
      <Box
        key={event.id}
        ref={binders.bindFlight(index)}
        dir={isRtl ? 'rtl' : 'ltr'}
        sx={getFlyingCardStyle}
      >
        <Box ref={binders.bindFlightGlass(index)} sx={getFlyingGlassStyle} />
        <Box ref={binders.bindFlightSolid(index)} sx={getFlyingSolidStyle} />
        <TransactionRow event={event} isFloating />
      </Box>
    ))}
  </Box>
);

export default FlyingNotifications;
