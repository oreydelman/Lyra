import { collectUmbrellaIds, joinCategoryPath, listSubsOf } from '@lyra/shared';

import { CategoryDto } from '@/types/Category';

export type NameCategory = (category: CategoryDto) => string;

export interface CategoryTreeRow {
  category: CategoryDto;
  name: string;
  isUmbrella: boolean;
  isSub: boolean;
}

const byName = (a: CategoryTreeRow, b: CategoryTreeRow) => a.name.localeCompare(b.name);

// Every umbrella is followed by its subs, so a flat list can still show who belongs to whom.
export const listCategoryTree = (
  categories: CategoryDto[],
  getName: NameCategory
): CategoryTreeRow[] => {
  const ids = new Set(categories.map(category => category._id));
  const umbrellaIds = collectUmbrellaIds(categories);
  const isSub = ({ parentId }: CategoryDto) => !!parentId && ids.has(parentId);
  const toRow = (category: CategoryDto): CategoryTreeRow => ({
    category,
    name: getName(category),
    isUmbrella: umbrellaIds.has(category._id),
    isSub: isSub(category),
  });

  return categories
    .filter(category => !isSub(category))
    .map(toRow)
    .sort(byName)
    .flatMap(row => [row, ...listSubsOf(categories, row.category._id).map(toRow).sort(byName)]);
};

export const isUmbrella = (categories: CategoryDto[], categoryId: string) =>
  categories.some(({ parentId }) => parentId === categoryId);

// The name of the category an expense is saved on. On the umbrella itself that is its general part.
export const getCategoryPath = (
  category: CategoryDto,
  categories: CategoryDto[],
  getName: NameCategory,
  generalName: string
) => {
  const umbrella = categories.find(({ _id }) => _id === category.parentId);

  if (umbrella) {
    return joinCategoryPath(getName(umbrella), getName(category));
  }

  return isUmbrella(categories, category._id)
    ? joinCategoryPath(getName(category), generalName)
    : getName(category);
};

// Keeps the order of the list and only brings each sub next to its umbrella.
export const keepSubsTogether = (categories: CategoryDto[]) => {
  const ids = new Set(categories.map(({ _id }) => _id));

  return categories
    .filter(({ parentId }) => !parentId || !ids.has(parentId))
    .flatMap(category => [category, ...listSubsOf(categories, category._id)]);
};

// An umbrella's budget is the sum of its subs, so only what is inside it can be given one.
export const listBudgetableCategories = (categories: CategoryDto[]) =>
  keepSubsTogether(categories).filter(({ _id }) => !isUmbrella(categories, _id));

const WHOLE_UMBRELLA_PREFIX = 'all:';

// In the filter an umbrella's own id stands for its general part, so "all of it" needs its own id.
export const toWholeUmbrellaId = (umbrellaId: string) => `${WHOLE_UMBRELLA_PREFIX}${umbrellaId}`;

const isWholeUmbrellaId = (id: string) => id.startsWith(WHOLE_UMBRELLA_PREFIX);

const listMemberIds = (categories: CategoryDto[], umbrellaId: string) => [
  umbrellaId,
  ...listSubsOf(categories, umbrellaId).map(({ _id }) => _id),
];

export const markWholeUmbrellas = (categories: CategoryDto[], selectedIds: string[]) => {
  const selected = new Set(selectedIds);
  const wholeIds = [...collectUmbrellaIds(categories)]
    .filter(id => listMemberIds(categories, id).every(memberId => selected.has(memberId)))
    .map(toWholeUmbrellaId);

  return [...selectedIds, ...wholeIds];
};

// Turns what is ticked in the list back into real category ids.
export const resolveSelectedCategories = (
  categories: CategoryDto[],
  previousIds: string[],
  nextIds: string[]
) => {
  const membersOf = (ids: string[]) =>
    ids
      .filter(isWholeUmbrellaId)
      .flatMap(id => listMemberIds(categories, id.slice(WHOLE_UMBRELLA_PREFIX.length)));
  const ticked = membersOf(nextIds.filter(id => !previousIds.includes(id)));
  const unticked = new Set(membersOf(previousIds.filter(id => !nextIds.includes(id))));
  const kept = nextIds.filter(id => !isWholeUmbrellaId(id) && !unticked.has(id));

  return [...new Set([...kept, ...ticked])];
};

// Where the expenses of a category can go: from an umbrella into its subs, otherwise anywhere.
export const listMoveTargets = (categories: CategoryDto[], fromId: string) => {
  const subs = listSubsOf(categories, fromId);

  return subs.length > 0
    ? subs
    : categories.filter(({ _id, type }) => type === 'Expense' && _id !== fromId);
};

export const canHoldSubs = ({ type, parentId }: CategoryDto) => type === 'Expense' && !parentId;

export const listPossibleUmbrellas = (categories: CategoryDto[], category: CategoryDto) => {
  if (category.type !== 'Expense' || isUmbrella(categories, category._id)) {
    return [];
  }

  return categories.filter(
    other => canHoldSubs(other) && other._id !== category._id && other._id !== category.parentId
  );
};
