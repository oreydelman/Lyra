type Point = [x: number, y: number];

export interface DigitStrip {
  x: number;
  y: number;
  angle: number;
  width: number;
}

const DIGIT_SPACING = 1.5;
const SMOOTHING_PASSES = 16;

const arc = (cx: number, cy: number, r: number, from: number, to: number): Point[] =>
  Array.from({ length: 50 }, (_, index) => {
    const angle = ((from + ((to - from) * index) / 49) * Math.PI) / 180;

    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  });

const soften = (value: number) => Math.sign(value) * Math.abs(value) ** 0.8;

const SIX: Point[] = [
  [0.36, 0.9],
  [0.1, 0.74],
  [-0.16, 0.5],
  [-0.38, 0.18],
  [-0.5, -0.14],
  ...arc(0, -0.38, 0.52, 182, 540),
];

const STROKES: Record<string, Point[]> = {
  0: Array.from({ length: 81 }, (_, index) => {
    const angle = (index / 80) * Math.PI * 2 + Math.PI / 2;

    return [0.54 * soften(Math.cos(angle)), 0.9 * soften(Math.sin(angle))];
  }),
  1: [
    [-0.34, 0.56],
    [0.08, 0.9],
    [0.08, -0.9],
  ],
  2: [...arc(0, 0.42, 0.5, 165, -38), [-0.52, -0.88], [0.56, -0.88]],
  3: [...arc(-0.04, 0.44, 0.45, 150, -80), ...arc(-0.04, -0.42, 0.5, 80, -150)],
  4: [
    [0.26, -0.9],
    [0.26, 0.9],
    [-0.56, -0.36],
    [0.6, -0.36],
  ],
  5: [[0.48, 0.88], [-0.36, 0.88], [-0.44, 0.08], ...arc(-0.02, -0.34, 0.54, 128, -145)],
  6: SIX,
  7: [
    [-0.54, 0.88],
    [0.56, 0.88],
    [-0.14, -0.9],
  ],
  8: [...arc(0, 0.46, 0.42, -90, 270), ...arc(0, -0.42, 0.5, 90, -270)],
  9: SIX.map(([x, y]): Point => [-x, -y]),
};

const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

const mix = (a: Point, b: Point, share: number): Point => [
  a[0] + (b[0] - a[0]) * share,
  a[1] + (b[1] - a[1]) * share,
];

const spaceEvenly = (points: Point[], count: number): Point[] => {
  const travelled = points.reduce<number[]>(
    (all, point, index) => [
      ...all,
      index === 0 ? 0 : all[index - 1] + distance(points[index - 1], point),
    ],
    []
  );
  const length = travelled[travelled.length - 1];

  return Array.from({ length: count }, (_, index) => {
    // Rounding can land just past the end, where there is no stroke to follow.
    const wanted = Math.min(length, (length * index) / (count - 1));
    const next = Math.max(
      1,
      travelled.findIndex(value => value >= wanted)
    );
    const gap = travelled[next] - travelled[next - 1] || 1;

    return mix(points[next - 1], points[next], (wanted - travelled[next - 1]) / gap);
  });
};

const smooth = (points: Point[]): Point[] =>
  points.map((point, index) => {
    const before = points[index - 1];
    const after = points[index + 1];

    return before && after ? mix(point, mix(before, after, 0.5), 0.5) : point;
  });

const toStrips = (points: Point[], offset: number): DigitStrip[] =>
  points.map(([x, y], index) => {
    const first = Math.max(0, index - 2);
    const last = Math.min(points.length - 1, index + 2);
    const [from, to] = [points[first], points[last]];

    return {
      x: x + offset,
      y,
      angle: Math.atan2(to[1] - from[1], to[0] - from[0]),
      width: distance(from, to) / (last - first),
    };
  });

/** Lays strips side by side along the strokes of a number such as 2026. */
export const buildDigitStrips = (text: string, strips: number): DigitStrip[] => {
  const digits = [...text];

  return digits.flatMap((digit, index) => {
    const count =
      Math.round((strips * (index + 1)) / digits.length) -
      Math.round((strips * index) / digits.length);
    let points = spaceEvenly(STROKES[digit], count);

    for (let pass = 0; pass < SMOOTHING_PASSES; pass++) {
      points = smooth(points);
    }

    return toStrips(points, (index - (digits.length - 1) / 2) * DIGIT_SPACING);
  });
};
