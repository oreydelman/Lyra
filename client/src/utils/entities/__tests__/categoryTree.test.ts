import { describe, expect, it } from 'vitest';

import { CategoryDto } from '@/types/Category';
import { CATEGORIES, makeCategory } from '@/utils/entities/__tests__/categoryFixtures';
import {
  getCategoryPath,
  keepSubsTogether,
  listBudgetableCategories,
  listCategoryTree,
  listMoveTargets,
  listPossibleUmbrellas,
  markWholeUmbrellas,
  resolveSelectedCategories,
  toWholeUmbrellaId,
} from '@/utils/entities/categoryTree';

const getName = ({ name }: CategoryDto) => name;
const byId = (id: string) => CATEGORIES.find(({ _id }) => _id === id)!;
const pathOf = (id: string) => getCategoryPath(byId(id), CATEGORIES, getName, 'general');
const idsOf = (categories: CategoryDto[]) => categories.map(({ _id }) => _id);

describe('the category tree', () => {
  it('lists every umbrella by name with its subs right after it', () => {
    const rows = listCategoryTree(CATEGORIES, getName);

    expect(idsOf(rows.map(({ category }) => category))).toEqual([
      'lisa',
      'lisa-dates',
      'lisa-gifts',
      'mom',
      'mom-gifts',
      'regular',
    ]);
    expect(rows.filter(row => row.isUmbrella).map(({ name }) => name)).toEqual(['lisa', 'mom']);
  });

  it('shows a sub whose umbrella is not in the list as a regular row', () => {
    const [row] = listCategoryTree([byId('lisa-gifts')], getName);

    expect(row).toMatchObject({ isSub: false, isUmbrella: false });
  });

  it('tells two subs with the same name apart, and names the general part', () => {
    expect(pathOf('lisa-gifts')).toBe('lisa · gifts');
    expect(pathOf('mom-gifts')).toBe('mom · gifts');
    expect(pathOf('lisa')).toBe('lisa · general');
    expect(pathOf('regular')).toBe('regular');
  });

  it('keeps the order of a list and only moves subs next to their umbrella', () => {
    expect(idsOf(keepSubsTogether(CATEGORIES))).toEqual([
      'regular',
      'mom',
      'mom-gifts',
      'lisa',
      'lisa-gifts',
      'lisa-dates',
    ]);
  });

  it('leaves a flat list exactly as it is', () => {
    const flat = [makeCategory('b'), makeCategory('a'), makeCategory('c')];

    expect(keepSubsTogether(flat)).toEqual(flat);
    expect(listBudgetableCategories(flat)).toEqual(flat);
  });

  it('gives budgets to subs and regular categories, never to an umbrella', () => {
    expect(idsOf(listBudgetableCategories(CATEGORIES))).toEqual([
      'regular',
      'mom-gifts',
      'lisa-gifts',
      'lisa-dates',
    ]);
  });
});

describe('where things can move', () => {
  it('moves expenses of an umbrella into its subs only', () => {
    expect(idsOf(listMoveTargets(CATEGORIES, 'lisa'))).toEqual(['lisa-gifts', 'lisa-dates']);
  });

  it('never offers an umbrella to another umbrella, to itself, or to an income category', () => {
    const income = makeCategory('salary', { type: 'Income' });

    expect(listPossibleUmbrellas(CATEGORIES, byId('lisa'))).toEqual([]);
    expect(listPossibleUmbrellas([...CATEGORIES, income], income)).toEqual([]);
    expect(idsOf(listPossibleUmbrellas([...CATEGORIES, income], byId('regular')))).toEqual([
      'mom',
      'lisa',
    ]);
  });

  it('leaves out the umbrella a sub is already under', () => {
    expect(idsOf(listPossibleUmbrellas(CATEGORIES, byId('lisa-dates')))).toEqual([
      'regular',
      'mom',
    ]);
  });
});

describe('ticking umbrellas in the filter', () => {
  const whole = toWholeUmbrellaId('lisa');
  const all = ['lisa', 'lisa-gifts', 'lisa-dates'];

  it('ticks everything inside an umbrella at once', () => {
    const picked = resolveSelectedCategories(CATEGORIES, ['regular'], ['regular', whole]);

    expect(picked).toEqual(['regular', ...all]);
    expect(markWholeUmbrellas(CATEGORIES, picked)).toContain(whole);
  });

  it('unticks everything inside it at once', () => {
    const shown = markWholeUmbrellas(CATEGORIES, ['regular', ...all]);

    expect(
      resolveSelectedCategories(
        CATEGORIES,
        shown,
        shown.filter(id => id !== whole)
      )
    ).toEqual(['regular']);
  });

  it('unticking one sub leaves the others and drops the mark on the umbrella', () => {
    const shown = markWholeUmbrellas(CATEGORIES, all);
    const picked = resolveSelectedCategories(
      CATEGORIES,
      shown,
      shown.filter(id => id !== 'lisa-dates')
    );

    expect(picked).toEqual(['lisa', 'lisa-gifts']);
    expect(markWholeUmbrellas(CATEGORIES, picked)).not.toContain(whole);
  });
});
