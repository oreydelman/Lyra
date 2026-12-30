import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import type { CSSProperties } from 'react';

interface RollingCountProps {
  value: number;
}

const FIRST_REEL_SECONDS = 2.2;
const LATER_REEL_SECONDS = 0.7;

/** Rolls every digit into place, the last one longest. Must be inside a StepPane. */
const RollingCount = ({ value }: RollingCountProps) => (
  <>
    <Box component="span" sx={visuallyHidden}>
      {value}
    </Box>
    {/* An attribute, because the RTL plugin turns a CSS direction around. */}
    <span data-piece="count" dir="ltr" aria-hidden>
      {[...String(value)].map((digit, index) => {
        const stops = index * 20 + Number(digit);

        return (
          <span
            key={index}
            data-reel
            style={
              {
                '--stops': stops,
                '--roll': `${FIRST_REEL_SECONDS + index * LATER_REEL_SECONDS}s`,
              } as CSSProperties
            }
          >
            {Array.from({ length: stops + 1 }, (_, stop) => (
              <i key={stop}>{stop % 10}</i>
            ))}
          </span>
        );
      })}
    </span>
  </>
);

export default RollingCount;
