import { beforeEach, describe, expect, it } from 'vitest';

import { NEW_INDEX, OLD_INDEX, swapCategoryNameIndex } from '../../../scripts/categoryNameIndex';
import Category from '../../../src/models/Category';
import { createWorld } from '../helpers/factories';
import { addCategory, addSubs } from '../helpers/subCategories';

const indexNames = async () => (await Category.collection.indexes()).map(index => index.name);

beforeEach(async () => {
  await Category.collection.createIndex({ workspaceId: 1, name: 1, type: 1 }, { unique: true });
});

describe('dropping the old rule on category names', () => {
  it('changes nothing on a dry run', async () => {
    expect(await swapCategoryNameIndex(Category.collection, true)).toBe('drop');
    expect(await indexNames()).toEqual(expect.arrayContaining([OLD_INDEX, NEW_INDEX]));
  });

  it('drops only the old index and is safe to run twice', async () => {
    const before = await indexNames();

    expect(await swapCategoryNameIndex(Category.collection, false)).toBe('drop');
    expect(await swapCategoryNameIndex(Category.collection, false)).toBe('already-dropped');
    expect(await indexNames()).toEqual(before.filter(name => name !== OLD_INDEX));
  });

  it('leaves the old index until the new one exists', async () => {
    await Category.collection.dropIndex(NEW_INDEX);

    expect(await swapCategoryNameIndex(Category.collection, false)).toBe('new-index-missing');
    expect(await indexNames()).toContain(OLD_INDEX);

    await Category.createIndexes();
  });

  it('until it has run, a second sub with the same name is refused in plain words', async () => {
    const world = await createWorld();
    const lisaId = await addCategory(world, 'ליסה');
    const momId = await addCategory(world, 'אמא');
    await addSubs(world, lisaId, ['מתנות']);

    const refused = await addSubs(world, momId, ['טיפוח', 'מתנות']);
    expect([refused.status, refused.body.error]).toEqual([409, 'CATEGORY_NAME_TAKEN']);
    expect(await Category.countDocuments({ parentId: momId })).toBe(0);

    await swapCategoryNameIndex(Category.collection, false);

    expect((await addSubs(world, momId, ['טיפוח', 'מתנות'])).status).toBe(201);
  });
});
