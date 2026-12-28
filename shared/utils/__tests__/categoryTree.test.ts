import { describe, expect, it } from 'vitest';

import {
  collectUmbrellaIds,
  expandUmbrellaIds,
  generalNameFor,
  isGeneralName,
  nameOutsideUmbrella,
} from '../categoryTree';
import { totalUmbrella } from '../umbrellaTotals';

const categories = [
  { _id: 'lisa', name: 'ליסה' },
  { _id: 'dates', name: 'דייטים', parentId: 'lisa' },
  { _id: 'gifts', name: 'מתנות', parentId: 'lisa' },
  { _id: 'food', name: 'אוכל', parentId: null },
];

describe('category tree', () => {
  it('finds umbrellas by their subs', () => {
    expect([...collectUmbrellaIds(categories)]).toEqual(['lisa']);
  });

  it('expands an umbrella to all its subs, and nothing else', () => {
    expect(expandUmbrellaIds(categories, ['lisa', 'food', 'dates'])).toEqual([
      'lisa',
      'dates',
      'gifts',
      'food',
    ]);
  });

  it('reserves the general name in both languages', () => {
    expect([' כללי ', 'GENERAL', 'כללית'].map(isGeneralName)).toEqual([true, true, false]);
    expect([generalNameFor('ליסה'), generalNameFor('Lisa')]).toEqual(['כללי', 'General']);
  });

  it('finds a free name within the length limit', () => {
    expect(nameOutsideUmbrella('מתנות', 'ליסה', ['אוכל'])).toBe('מתנות');
    expect(nameOutsideUmbrella('מתנות', 'ליסה', ['מתנות'])).toBe('מתנות (ליסה)');
    expect(nameOutsideUmbrella('מתנות', 'ליסה', ['מתנות', 'מתנות (ליסה)'])).toBe('מתנות (2)');

    const long = 'א'.repeat(30);
    const freed = nameOutsideUmbrella(long, 'ב'.repeat(30), [long]);
    expect(freed.length).toBeLessThanOrEqual(30);
    expect(freed).not.toBe(long);
  });
});

describe('umbrella totals', () => {
  it('measures the budget against general spending and the subs that have a budget', () => {
    expect(
      totalUmbrella({ spent: 90, budget: null }, [
        { spent: 910, budget: 800 },
        { spent: 240, budget: 500 },
        { spent: 350, budget: null },
      ])
    ).toEqual({
      spent: 1590,
      budget: 1300,
      spentInBudget: 1240,
      spentOutsideBudget: 350,
      left: 60,
    });
  });

  it('has nothing left to show when nobody has a budget', () => {
    expect(
      totalUmbrella({ spent: 90, budget: null }, [{ spent: 10, budget: null }])
    ).toMatchObject({ spent: 100, budget: null, left: null });
  });

  it('counts a budget the umbrella had before it got subs', () => {
    expect(
      totalUmbrella({ spent: 600, budget: 1000 }, [{ spent: 0, budget: null }])
    ).toMatchObject({ budget: 1000, left: 400 });
  });
});
