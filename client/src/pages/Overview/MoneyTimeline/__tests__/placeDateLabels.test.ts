import { describe, expect, it } from 'vitest';

import { placeDateLabels } from '@/pages/Overview/MoneyTimeline/TimelineChart/placeDateLabels';

const AXIS = { left: 0, right: 300, firstDay: 'today', lastDay: '31 Jan' };

const place = (options: Partial<Parameters<typeof placeDateLabels>[0]>) =>
  placeDateLabels({ ...AXIS, monthStarts: [], ...options }).map(({ text, x }) => [text, x]);

describe('the dates under the graph', () => {
  it('start and end inside its edges', () => {
    expect(place({})).toEqual([
      ['today', 15],
      ['31 Jan', 282],
    ]);
  });

  it('put the lowest day under its own point', () => {
    expect(place({ lowest: { text: '10 Jan', x: 120 } })).toContainEqual(['10 Jan', 120]);
  });

  it('move the lowest day aside when it is right next to an end', () => {
    expect(place({ lowest: { text: '1 Jan', x: 10 } })).toContainEqual(['1 Jan', 53]);
    expect(place({ lowest: { text: '30 Jan', x: 296 } })).toContainEqual(['30 Jan', 238]);
  });

  it('skip a month start that would touch another date', () => {
    const labels = place({
      lowest: { text: '10 Jan', x: 120 },
      monthStarts: [
        { text: '1 Jan', x: 30 },
        { text: '1 Feb', x: 200 },
        { text: '1 Mar', x: 210 },
      ],
    });

    expect(labels.map(([text]) => text)).toEqual(['today', '31 Jan', '10 Jan', '1 Feb']);
  });
});
