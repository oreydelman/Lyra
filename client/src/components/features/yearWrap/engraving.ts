import type { WrapPattern } from '@lyra/shared';

/** The rosette is drawn in a square of this size, the waves in a tall note. */
export const ROSETTE_SIZE = 1000;
export const NOTE_WIDTH = 1080;
export const NOTE_HEIGHT = 1920;

const CENTER = ROSETTE_SIZE / 2;
const INNER_RADIUS = 34;
const OUTER_RADIUS = 492;
const LINES_IN_RING = 6;
const POINTS_IN_PETAL = 12;
const QUIET_RING_WIDTH = 0.42;
const RING_OVERLAP = 1.18;
const FEWEST_PETALS = 7;
const PETAL_VARIETY = 6;
const TURN = Math.PI * 2;

const LINES_IN_BAND = 7;
const POINTS_IN_WAVE_LINE = 72;
const QUIET_BAND_HEIGHT = 0.25;

export interface RosetteRing {
  path: string;
  radius: number;
  thickness: number;
  isBusiest: boolean;
}

const toPoint = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Seven rings of engraved lace, Sunday in the middle. A ring is as wide as that weekday was busy,
 * and quiet days keep a thin ring so even a single week fills the note.
 */
export const buildRosette = ({ weekdays, purchases }: WrapPattern): RosetteRing[] => {
  const widths = weekdays.map(share => QUIET_RING_WIDTH + share);
  const unit = (OUTER_RADIUS - INNER_RADIUS) / widths.reduce((sum, width) => sum + width, 0);
  const petals = FEWEST_PETALS + (purchases % PETAL_VARIETY);
  const busiest = weekdays.indexOf(Math.max(...weekdays));
  let inner = INNER_RADIUS;

  return widths.map((width, ring) => {
    const thickness = width * unit;
    const radius = inner + thickness / 2;
    inner += thickness;

    return {
      path: buildRing(radius, (thickness * RING_OVERLAP) / 2, petals * (ring + 1)),
      radius,
      thickness,
      isBusiest: ring === busiest,
    };
  });
};

const buildRing = (radius: number, reach: number, petals: number): string =>
  Array.from({ length: LINES_IN_RING }, (_, line) => {
    const phase = (line / LINES_IN_RING) * TURN;
    const points = Array.from({ length: petals * POINTS_IN_PETAL }, (__, i) => {
      const angle = (i / (petals * POINTS_IN_PETAL)) * TURN;
      const wave =
        Math.sin(petals * angle + phase) * 0.8 + Math.sin(petals * 2 * angle - phase) * 0.2;
      const distance = radius + reach * wave;

      return toPoint(CENTER + distance * Math.cos(angle), CENTER + distance * Math.sin(angle));
    });

    return `M${points.join('L')}Z`;
  }).join('');

/** Twelve bands of waves down the note, January on top. Expensive months swell. */
export const buildWaves = ({ months }: WrapPattern): string => {
  const bandHeight = NOTE_HEIGHT / months.length;

  return months
    .map((share, band) =>
      buildBand(
        bandHeight * (band + 0.5),
        (bandHeight / 2) * (QUIET_BAND_HEIGHT + share * (1 - QUIET_BAND_HEIGHT)),
        band
      )
    )
    .join('');
};

const buildBand = (middle: number, reach: number, band: number): string =>
  Array.from({ length: LINES_IN_BAND }, (_, line) => {
    const phase = (line / LINES_IN_BAND) * Math.PI;
    const points = Array.from({ length: POINTS_IN_WAVE_LINE + 1 }, (__, i) => {
      const along = i / POINTS_IN_WAVE_LINE;
      const swell = 0.55 + 0.45 * Math.sin(along * TURN * 1.5 + band);
      const y = middle + reach * swell * Math.sin(along * TURN * 3 + phase + band * 0.7);

      return toPoint(along * NOTE_WIDTH, y);
    });

    return `M${points.join('L')}`;
  }).join('');
