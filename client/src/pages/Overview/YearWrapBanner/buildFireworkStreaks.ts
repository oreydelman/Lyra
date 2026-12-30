export const FIREWORK_REACH = 100;

const STREAKS = 16;
const FULL_TURN = Math.PI * 2;
const FIRST_ANGLE = 0.12;
const START = 0.3;
const FALL = 0.2;
const REACHES = [1, 0.74, 0.9, 0.66];

interface Point {
  x: number;
  y: number;
}

/** The streaks of one firework around 0,0, each bending down a little as it flies out. */
export const buildFireworkStreaks = (): string[] =>
  Array.from({ length: STREAKS }, (_, index) => {
    const angle = FIRST_ANGLE + (index / STREAKS) * FULL_TURN;

    return drawStreak(angle, REACHES[index % REACHES.length] * FIREWORK_REACH);
  });

const drawStreak = (angle: number, reach: number) => {
  const from = getPointInFlight(angle, reach, START);
  const to = getPointInFlight(angle, reach, 1);
  const middle = (START + 1) / 2;
  // The control point that makes the curve follow the flight exactly.
  const bend = {
    x: Math.cos(angle) * reach * middle,
    y: Math.sin(angle) * reach * middle + FALL * reach * START,
  };

  return `M${write(from)}Q${write(bend)} ${write(to)}`;
};

const getPointInFlight = (angle: number, reach: number, time: number): Point => ({
  x: Math.cos(angle) * reach * time,
  y: Math.sin(angle) * reach * time + FALL * reach * time ** 2,
});

const write = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
