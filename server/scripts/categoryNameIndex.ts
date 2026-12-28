import mongoose from 'mongoose';

export const OLD_INDEX = 'workspaceId_1_name_1_type_1';
export const NEW_INDEX = 'workspaceId_1_parentId_1_name_1_type_1';

type IndexPlan = 'drop' | 'already-dropped' | 'new-index-missing';

// The new rule must already be in place: dropping the old one first would leave a moment in which
// two categories could get the same name.
export const planIndexSwap = async (categories: mongoose.mongo.Collection): Promise<IndexPlan> => {
  const names = (await categories.indexes()).map(index => index.name);

  if (!names.includes(NEW_INDEX)) {
    return 'new-index-missing';
  }

  return names.includes(OLD_INDEX) ? 'drop' : 'already-dropped';
};

export const swapCategoryNameIndex = async (
  categories: mongoose.mongo.Collection,
  isDryRun: boolean
): Promise<IndexPlan> => {
  const plan = await planIndexSwap(categories);

  if (plan === 'drop' && !isDryRun) {
    await categories.dropIndex(OLD_INDEX);
  }

  return plan;
};
