import { Color, Matrix4, Quaternion, Vector3 } from 'three';

import { buildDigitStrips } from '@/components/features/yearWrap/scene/digits';
import type { SceneColumn, SceneData } from '@/components/features/yearWrap/scene/sceneData';

export type SceneName =
  | 'ribbon'
  | 'reading'
  | 'title'
  | 'nextTitle'
  | 'timeline'
  | 'place'
  | 'weekdays'
  | 'bigDay'
  | 'months'
  | 'repeats';

export interface Strip {
  position: Vector3;
  turn: Quaternion;
  size: Vector3;
  color: Color;
}

/** What the camera must fit, and where it looks from. */
interface Shot {
  width: number;
  height: number;
  yaw: number;
  pitch: number;
  x?: number;
  y?: number;
  travel?: number;
  sway?: number;
}

export interface SceneLabel {
  text: string;
  x: number;
  isTop: boolean;
}

export interface Layout {
  shot: Shot;
  hasFloor?: boolean;
  labels?: SceneLabel[];
  /** Puts strip `index` in its place at `time`. `age` is how long this layout has been on. */
  place: (index: number, time: number, strip: Strip, age: number) => void;
  /** The layout's own notes, 0 low to 1 high. The sound of a chart is its data. */
  melody: number[];
  melodyTime?: [from: number, to: number];
  /** Which bass note sits under it. */
  root: number;
}

export const FLOOR_Y = -0.9;
export const TIMELINE_LENGTH = 9.6;

const BIG_DAY_LENGTH = 12;
const COLUMN_HEIGHT = 2.15;
const COLUMNS_ROOM = 6.2;
const FULL_YEAR = 365;
const BILL_MONTHS = 12;

const GOLD = new Color('#f6bd62');
const DIM = new Color('#4a4370');
const VIOLET = new Color('#8467e2');
const DARK = new Color('#1d1b33');
const YEAR_COLORS = ['#7352dc', '#9a80ee', '#d3a3cf', '#efc894'].map(color => new Color(color));
const BILL_COLORS = [GOLD, YEAR_COLORS[1], YEAR_COLORS[2]];

const FACING = new Vector3(0, 0, 1);
const LYING = new Quaternion().setFromAxisAngle(FACING, Math.PI / 2);

const basis = new Matrix4();
const along = new Vector3();
const up = new Vector3();
const side = new Vector3();
const ahead = new Vector3();
const behind = new Vector3();

export const clamp = (value: number, least = 0, most = 1) => Math.min(most, Math.max(least, value));

const paintYear = (share: number, color: Color) => {
  const scaled = clamp(share) * (YEAR_COLORS.length - 1);
  const first = Math.min(YEAR_COLORS.length - 2, Math.floor(scaled));

  color.copy(YEAR_COLORS[first]).lerp(YEAR_COLORS[first + 1], scaled - first);
};

export const createLayouts = (data: SceneData): Record<SceneName, Layout> => {
  const { days, dayOfStrip, direction, weekdays, months, bills, bigDay } = data;
  const strips = dayOfStrip.length;
  const last = strips - 1;
  const density = FULL_YEAR / strips;
  const across = (share: number, length: number) => direction * (0.5 - share) * length;

  const putOnRibbon = (share: number, time: number, lane: number, point: Vector3) =>
    point.set(
      across(share, 9),
      Math.sin(share * 7.4 + time * 0.55 + lane * 1.2) * 0.62 +
        Math.sin(share * 3.1 - time * 0.35) * 0.34,
      Math.cos(share * 6.2 + time * 0.42 + lane * 1.7) * 1.25
    );

  const layRibbon = (share: number, time: number, strip: Strip, lane: number, width: number) => {
    putOnRibbon(share, time, lane, strip.position);
    putOnRibbon(share + 0.002, time, lane, ahead);
    putOnRibbon(share - 0.002, time, lane, behind);
    along.subVectors(behind, ahead);
    const step = along.length() / 0.004 / strips;
    along.normalize();
    const twist = share * 5.2 + time * 0.28 + lane;
    up.set(0, 1, 0).addScaledVector(along, -along.y).normalize();
    side.crossVectors(along, up);
    ahead.copy(up).multiplyScalar(Math.cos(twist)).addScaledVector(side, Math.sin(twist));
    behind.crossVectors(along, ahead);
    strip.turn.setFromRotationMatrix(basis.makeBasis(along, ahead, behind));
    strip.size.set(step * 0.8, width, 0.05);
  };

  const layDigits = (text: string): Layout['place'] => {
    const places = buildDigitStrips(text, strips);

    return (index, time, strip) => {
      const { x, y, angle, width } = places[index];
      strip.position.set(
        x,
        y + Math.sin(time * 0.9 + x * 0.9) * 0.05,
        Math.sin(time * 0.8 + x * 1.4 + y) * 0.1
      );
      strip.turn.setFromAxisAngle(FACING, angle);
      strip.size.set(width * 0.8, 0.36, 0.42);
      paintYear((x + 2.7) / 5.4, strip.color);
    };
  };

  const layColumns = (
    columns: SceneColumn[],
    columnOf: (day: number) => number,
    paint: (column: number, color: Color) => void,
    widest: number
  ): Pick<Layout, 'place' | 'labels'> => {
    const spacing = Math.min(widest, COLUMNS_ROOM / columns.length);
    const toX = (column: number) => direction * ((columns.length - 1) / 2 - column) * spacing;
    const filled = Array<number>(columns.length).fill(0);
    const seats = dayOfStrip.map(day => filled[columnOf(day)]++);

    return {
      labels: columns.map(({ label, isTop }, column) => ({ text: label, x: toX(column), isTop })),
      place: (index, _time, strip) => {
        const column = columnOf(dayOfStrip[index]);
        const thickness = (columns[column].height * COLUMN_HEIGHT) / filled[column];
        strip.position.set(toX(column), (seats[index] + 0.5) * thickness + FLOOR_Y, 0);
        strip.turn.copy(LYING);
        strip.size.set(thickness * 0.78, spacing * 0.68, spacing * 0.68);
        paint(column, strip.color);
      },
    };
  };

  const layBills: Layout['place'] = (index, time, strip) => {
    const row = index % bills.length;
    const order = Math.floor(index / bills.length);
    const inRow = Math.floor((strips - row - 1) / bills.length) + 1;
    const month = Math.min(BILL_MONTHS - 1, Math.floor((order / inRow) * BILL_MONTHS));
    const perMonth = inRow / BILL_MONTHS;
    const seat = order - Math.ceil(month * perMonth);
    const beat = Math.max(0, Math.sin(time * 1.6 - month * 0.42 - row * 0.5)) ** 6 * 0.14;
    const thickness = (bills[row].height * 0.9) / Math.ceil(perMonth);
    strip.position.set(
      direction * ((BILL_MONTHS - 1) / 2 - month) * 0.5,
      (seat + 0.5) * thickness + FLOOR_Y + beat,
      (row - (bills.length - 1) / 2) * 1.02
    );
    strip.turn.copy(LYING);
    strip.size.set(thickness * 0.72, 0.36, 0.36);
    strip.color.copy(BILL_COLORS[row % BILL_COLORS.length]);
  };

  const byWeekday = layColumns(
    weekdays,
    day => days[day].weekday,
    (column, color) =>
      weekdays[column].isTop ? color.copy(GOLD) : color.copy(VIOLET).lerp(DIM, 0.25),
    0.78
  );
  const byMonth = layColumns(
    months,
    day => days[day].column,
    (column, color) =>
      months[column].isTop
        ? color.copy(GOLD)
        : paintYear((column / Math.max(1, months.length - 1)) * 0.62, color),
    0.56
  );
  const monthsWidth = Math.min(0.56 * months.length, COLUMNS_ROOM) + 0.4;
  const digitShot = { width: 6.1, height: 2.5, pitch: 0.06, sway: 0.16 };

  return {
    ribbon: {
      shot: { width: 4.7, height: 3.2, yaw: 0, pitch: 0.12 },
      root: 0,
      melody: spread(9, share => 0.5 + 0.28 * Math.sin(share * 7.4)),
      place: (index, time, strip) => {
        layRibbon(index / last, time, strip, 0, 1.5);
        paintYear(index / last, strip.color);
      },
    },
    reading: {
      shot: { width: 5.4, height: 3.2, yaw: 0.1 * direction, pitch: 0.12 },
      root: 4,
      melodyTime: [0.4, 2],
      melody: spread(13, share => 0.1 + share * 0.75),
      place: (index, time, strip, age) => {
        const share = index / last;
        const isRead = clamp((clamp((age - 0.3) / 1.6) * 1.2 - share) * 8);
        layRibbon(share, time, strip, 0, 1.5);
        paintYear(share, strip.color);
        strip.color.lerp(DARK, 1 - isRead);
      },
    },
    title: {
      shot: { ...digitShot, yaw: 0.2 },
      root: 0,
      melody: [0.1, 0.28, 0.39, 0.55, 0.66, 0.83],
      place: layDigits(data.title),
    },
    nextTitle: {
      shot: { ...digitShot, yaw: -0.18 },
      root: 0,
      melody: [0.28, 0.39, 0.55, 0.66, 0.83, 0.94, 1],
      place: layDigits(data.nextTitle ?? data.title),
    },
    timeline: {
      shot: {
        width: 5.2,
        height: 2.5,
        yaw: 0.5 * direction,
        pitch: 0.2,
        y: -0.1,
        travel: 3 * direction,
      },
      hasFloor: true,
      root: 0,
      melody: spread(7, share => 0.2 + 0.4 * share),
      place: (index, time, strip) => {
        const share = index / last;
        const height = 0.05 + days[dayOfStrip[index]].height * 2.1;
        strip.position.set(
          across(share, TIMELINE_LENGTH),
          height / 2 + FLOOR_Y,
          Math.sin(share * 8 + time * 0.3) * 0.5
        );
        strip.turn.identity();
        strip.size.set(0.0195 * density, height, 0.34);
        paintYear(share, strip.color);
      },
    },
    place: {
      shot: { width: 5, height: 3.4, yaw: -0.18 * direction, pitch: 0.1 },
      root: 2,
      melody: spread(10, (share, index) =>
        index % 3 === 0 ? 0.72 + share * 0.12 : 0.3 + share * 0.15
      ),
      place: (index, time, strip) => {
        const share = index / last;

        if (days[dayOfStrip[index]].isAtTopPlace) {
          layRibbon(share, time, strip, 0.35, 0.95);
          strip.position.y += 0.72;
          strip.size.x *= 1.8;
          strip.color.copy(GOLD);
        } else {
          layRibbon(share, time, strip, 0, 0.8);
          strip.position.y -= 0.62;
          strip.color.copy(DIM);
        }
      },
    },
    weekdays: {
      ...byWeekday,
      shot: { width: 5.7, height: 2.9, yaw: -0.42 * direction, pitch: 0.3 },
      hasFloor: true,
      root: 3,
      melody: weekdays.map(({ height }) => 0.1 + height * 0.75),
    },
    bigDay: {
      shot: {
        width: 3.1,
        height: 2.9,
        yaw: -0.5 * direction,
        pitch: 0.14,
        x: across((bigDay + 0.5) / days.length, BIG_DAY_LENGTH),
        y: 0.1,
      },
      hasFloor: true,
      root: 1,
      melody: [0.25, 0.3, 0.22, 0.3, 0.25, 0.92],
      place: (index, _time, strip) => {
        const day = dayOfStrip[index];
        const isBig = day === bigDay;
        const height = isBig ? 2.2 : 0.05 + days[day].height * 1.1;
        strip.position.set(
          across(index / last, BIG_DAY_LENGTH),
          height / 2 + FLOOR_Y,
          isBig ? 0 : Math.sin(index * 0.05) * 0.12
        );
        strip.turn.identity();
        strip.size.set((isBig ? 0.055 : 0.023) * density, height, 0.36);

        if (isBig) {
          strip.color.copy(GOLD);
        } else {
          strip.color.copy(VIOLET).lerp(DIM, 0.6);
        }
      },
    },
    months: {
      ...byMonth,
      shot: { width: Math.max(4, monthsWidth), height: 2.9, yaw: 0.4 * direction, pitch: 0.3 },
      hasFloor: true,
      root: 2,
      melody: months.map(({ height }) => 0.02 + height * 0.83),
    },
    repeats: {
      shot: { width: 6.3, height: 3, yaw: 0.34 * direction, pitch: 0.52, y: -0.45 },
      hasFloor: true,
      root: 4,
      melody: [0.75, 0.5, 0.28, 0.75, 0.5, 0.28, 0.75, 0.5, 0.28],
      place: layBills,
    },
  };
};

const spread = (count: number, toLevel: (share: number, index: number) => number) =>
  Array.from({ length: count }, (_, index) => toLevel(index / (count - 1), index));
