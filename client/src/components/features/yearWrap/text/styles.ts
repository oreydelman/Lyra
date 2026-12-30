import type { SxProps, Theme } from '@mui/material/styles';

const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
const FACT_COLOR = '#ffc978';
const REEL_FADE = 'linear-gradient(transparent, #000 14%, #000 86%, transparent)';

/** How every piece of a screen's words comes in and goes out. */
export const getMotionStyle = (): SxProps<Theme> => ({
  '@keyframes wrapShine': {
    '0%': { color: '#a78bfa' },
    '45%': { color: '#ffd48a' },
    '100%': { color: '#f4f2fa' },
  },
  perspective: '700px',
  '& [data-word]': { display: 'inline-block', maxWidth: '100%' },
  '& [data-fact]': { color: FACT_COLOR, fontWeight: 700 },
  '& [data-piece]': {
    opacity: 0,
    transformOrigin: '50% 100%',
    transition: 'opacity 0.4s, transform 0.4s cubic-bezier(0.5, 0, 0.8, 0.4)',
  },
  '& [data-piece="letter"], & [data-piece="word"], & [data-piece="count"]': {
    display: 'inline-block',
    transform: 'translateY(calc(var(--way) * 0.75em)) rotateX(calc(var(--way) * -75deg))',
  },
  '& [data-piece="block"]': { transform: 'translateY(calc(var(--way) * 26px)) scale(0.97)' },
  '&[data-state="on"] [data-piece]': {
    opacity: 1,
    transform: 'none',
    transition: 'opacity 0.5s, transform 0.85s cubic-bezier(0.16, 1.12, 0.3, 1)',
    transitionDelay: 'calc(var(--lead) + var(--order, 0) * 24ms)',
  },
  '&[data-state="leaving"] [data-piece]': { transitionDelay: 'calc(var(--order, 0) * 6ms)' },
  '&[data-state="on"] [data-piece="letter"], &[data-state="on"] [data-piece="count"]': {
    animation: 'wrapShine 1.3s calc(var(--lead) + 0.25s + var(--order, 0) * 34ms) both',
  },
  '& [data-piece="count"]': {
    display: 'inline-flex',
    height: '1em',
    lineHeight: 1,
    overflow: 'hidden',
    maskImage: REEL_FADE,
    WebkitMaskImage: REEL_FADE,
  },
  '& [data-reel]': { display: 'block' },
  '& [data-reel] i': { display: 'block', height: '1em', fontStyle: 'normal' },
  '&[data-state="on"] [data-reel], &[data-state="leaving"] [data-reel]': {
    transform: 'translateY(calc(var(--stops) * -1em))',
  },
  '&[data-state="on"] [data-reel]': {
    transition: 'transform var(--roll) cubic-bezier(0.15, 0.75, 0.2, 1) 0.7s',
  },
  [REDUCED_MOTION]: {
    '& [data-piece], &[data-state="on"] [data-piece], &[data-state="on"] [data-reel]': {
      transition: 'none',
      animation: 'none',
    },
  },
});
