import { DEMO_COLORS } from '@/pages/Home/HeroSection/HeroPhone/demoColors';
import { type HeroFrame } from '@/pages/Home/HeroSection/HeroPhone/demoTimeline';
import { type FlightPath, getFlightStyle } from '@/pages/Home/HeroSection/HeroPhone/phoneGeometry';
import { formatCurrency } from '@/utils/currency';

type SingleNodeKey =
  | 'balanceValue'
  | 'balanceShake'
  | 'balanceGreenGlow'
  | 'balanceRedGlow'
  | 'screenRedEdge'
  | 'sceneRedGlow'
  | 'bumpLayer';

export type HeroNodes = Record<SingleNodeKey, HTMLElement | null> & {
  flights: (HTMLElement | null)[];
  flightGlass: (HTMLElement | null)[];
  flightSolid: (HTMLElement | null)[];
};

export interface HeroNodeBinders {
  bindNode: (key: SingleNodeKey) => (element: HTMLElement | null) => void;
  bindFlight: (index: number) => (element: HTMLElement | null) => void;
  bindFlightGlass: (index: number) => (element: HTMLElement | null) => void;
  bindFlightSolid: (index: number) => (element: HTMLElement | null) => void;
}

export const createEmptyHeroNodes = (): HeroNodes => ({
  balanceValue: null,
  balanceShake: null,
  balanceGreenGlow: null,
  balanceRedGlow: null,
  screenRedEdge: null,
  sceneRedGlow: null,
  bumpLayer: null,
  flights: [],
  flightGlass: [],
  flightSolid: [],
});

export const formatDemoBalance = (balance: number) => formatCurrency(Math.round(balance), 'ILS');

const setStyle = (element: HTMLElement | null, property: string, value: string) => {
  element?.style.setProperty(property, value);
};

const writeFlight = (nodes: HeroNodes, index: number, progress: number | null, path: FlightPath) => {
  const card = nodes.flights[index];

  if (!card) {
    return;
  }

  if (progress === null) {
    card.style.visibility = 'hidden';
    card.style.willChange = 'auto';

    return;
  }

  const style = getFlightStyle(progress, path);
  card.style.visibility = 'visible';
  card.style.willChange = 'transform, opacity';
  card.style.transform = style.transform;
  card.style.opacity = String(style.opacity);
  setStyle(nodes.flightGlass[index], 'opacity', String(style.glassOpacity));
  setStyle(nodes.flightSolid[index], 'opacity', String(1 - style.glassOpacity));
};

// The balance tween writes one text node per frame instead of re-rendering React.
export const writeHeroFrame = (nodes: HeroNodes, frame: HeroFrame, path: FlightPath) => {
  if (nodes.balanceValue) {
    nodes.balanceValue.textContent = formatDemoBalance(frame.balance);
    nodes.balanceValue.style.color = frame.isNegative ? DEMO_COLORS.red : DEMO_COLORS.text;
    nodes.balanceValue.style.textShadow = frame.isNegative ? '' : 'none';
  }

  setStyle(nodes.balanceShake, 'transform', `translate3d(${frame.shakeX}px, 0, 0)`);
  setStyle(nodes.balanceGreenGlow, 'opacity', String(frame.salaryGlow));
  setStyle(nodes.balanceRedGlow, 'opacity', frame.isNegative ? '1' : '0');
  setStyle(nodes.screenRedEdge, 'opacity', String(frame.dropLevel));
  setStyle(nodes.sceneRedGlow, 'opacity', String(frame.dropLevel));
  setStyle(nodes.bumpLayer, 'transform', `translate3d(0, ${frame.bumpY}px, 0)`);

  frame.flightProgress.forEach((progress, index) => {
    writeFlight(nodes, index, progress, path);
  });
};
