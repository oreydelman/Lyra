export interface DateLabel {
  text: string;
  // The middle of the label.
  x: number;
  isBold?: boolean;
}

interface DateLabelsParams {
  left: number;
  right: number;
  firstDay: string;
  lastDay: string;
  // Left out when the lowest point is one of the two ends.
  lowest?: DateLabel;
  monthStarts: DateLabel[];
}

const CHARACTER_WIDTH = 6;
const LABEL_GAP = 8;

const getHalfWidth = ({ text }: Pick<DateLabel, 'text'>) => (text.length * CHARACTER_WIDTH) / 2;

const hasRoomFor = (label: DateLabel, placed: DateLabel[]) =>
  placed.every(
    other => Math.abs(other.x - label.x) >= getHalfWidth(other) + getHalfWidth(label) + LABEL_GAP
  );

// Both ends and the lowest point always get a label. A month start gets one when there is room.
export const placeDateLabels = ({
  left,
  right,
  firstDay,
  lastDay,
  lowest,
  monthStarts,
}: DateLabelsParams): DateLabel[] => {
  const start = { text: firstDay, x: left + getHalfWidth({ text: firstDay }) };
  const end = { text: lastDay, x: right - getHalfWidth({ text: lastDay }) };
  const fixed = [start, end, ...(lowest ? [placeBetween(lowest, start, end)] : [])];

  return monthStarts.reduce(
    (placed, label) => (hasRoomFor(label, placed) ? [...placed, label] : placed),
    fixed
  );
};

const placeBetween = (label: DateLabel, start: DateLabel, end: DateLabel): DateLabel => {
  const lowestX = start.x + getHalfWidth(start) + LABEL_GAP + getHalfWidth(label);
  const highestX = end.x - getHalfWidth(end) - LABEL_GAP - getHalfWidth(label);

  return { ...label, x: Math.min(Math.max(label.x, lowestX), highestX) };
};
