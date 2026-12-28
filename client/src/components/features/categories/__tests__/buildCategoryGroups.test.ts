import { describe, expect, it } from 'vitest';

import { buildCategoryGroups } from '@/components/features/categories/buildCategoryGroups';
import i18n from '@/i18n';
import { CATEGORIES } from '@/utils/entities/__tests__/categoryFixtures';

const tCategories = i18n.getFixedT('he', 'categories');

const listGroups = (frequentIds: string[] = []) =>
  buildCategoryGroups(
    CATEGORIES.map(category => ({
      ...category,
      isFrequent: frequentIds.includes(category._id),
    })),
    tCategories
  ).map(({ options }) => options.map(({ value }) => value));

const TREE = ['lisa', 'lisa-dates', 'lisa-gifts', 'mom', 'mom-gifts', 'regular'];

describe('the category picker', () => {
  it('lists the subs under their umbrella', () => {
    expect(listGroups()).toEqual([TREE]);
  });

  it('keeps a frequent sub under its umbrella too, and a frequent umbrella above its subs', () => {
    expect(listGroups(['lisa-gifts'])).toEqual([['lisa-gifts'], TREE]);
    expect(listGroups(['lisa'])).toEqual([['lisa'], TREE]);
  });

  it('lists a frequent regular category once, as before', () => {
    expect(listGroups(['regular'])).toEqual([['regular'], TREE.slice(0, -1)]);
  });

  it('gives every row its own key, also when a sub is listed twice', () => {
    const keys = buildCategoryGroups(
      CATEGORIES.map(category => ({ ...category, isFrequent: true })),
      tCategories
    ).flatMap(({ options }) => options.map(({ key }) => key));

    expect(new Set(keys).size).toBe(keys.length);
  });
});
