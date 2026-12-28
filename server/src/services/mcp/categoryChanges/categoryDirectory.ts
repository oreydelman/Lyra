import { collectUmbrellaIds, generalNameFor, getParentId, joinCategoryPath } from '@lyra/shared';

import type { ICategory } from '../../../models/Category';

export interface CategoryEntry {
  id: string;
  type: ICategory['type'];
  // The one name shown to people: "Umbrella · Sub", with an umbrella's own expenses as its general part.
  fullName: string;
  umbrella: string | null;
  isUmbrella: boolean;
  // Every spelling that means exactly this category.
  exactNames: string[];
  // The part of a sub's name that another umbrella may repeat, so it never decides alone.
  shortName: string | null;
}

export const listCategoryEntries = (categories: ICategory[]): CategoryEntry[] => {
  const umbrellaIds = collectUmbrellaIds(categories);
  const namesById = new Map(categories.map(category => [String(category._id), category.name]));

  return categories.map(category => {
    const id = String(category._id);
    const umbrella = namesById.get(getParentId(category) ?? '') ?? null;
    const isUmbrella = umbrellaIds.has(id);
    const fullName = umbrella
      ? joinCategoryPath(umbrella, category.name)
      : isUmbrella
        ? joinCategoryPath(category.name, generalNameFor(category.name))
        : category.name;

    return {
      id,
      type: category.type,
      fullName,
      umbrella: umbrella ?? (isUmbrella ? category.name : null),
      isUmbrella,
      exactNames: isUmbrella ? [category.name, fullName] : [fullName],
      shortName: umbrella ? category.name : null,
    };
  });
};

export type TargetResult = { target: CategoryEntry } | { problem: string };

const normalize = (name: string) =>
  name.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/ ?· ?/g, ' · ').toLocaleLowerCase();

const describe = ({ fullName, id }: CategoryEntry) => `"${fullName}" (id ${id})`;

// Accepts an id or an exact full name and nothing looser. Whenever more than one category could be
// meant, the options go back to the assistant and nothing is chosen for the user.
export const resolveTarget = (query: string, entries: CategoryEntry[]): TargetResult => {
  const wanted = normalize(query);
  const isNamed = (entry: CategoryEntry) => entry.exactNames.some(name => normalize(name) === wanted);
  const isShortFor = ({ shortName }: CategoryEntry) =>
    shortName !== null && normalize(shortName) === wanted;

  const expenses = entries.filter(entry => entry.type === 'Expense');
  const exact = expenses.filter(entry => entry.id === query.trim() || isNamed(entry));
  const candidates = expenses.filter(entry => exact.includes(entry) || isShortFor(entry));

  if (candidates.length > 1) {
    return {
      problem: `"${query}" fits more than one category: ${candidates.map(describe).join(', ')}. Use an id.`,
    };
  }

  if (exact.length === 1) {
    return { target: exact[0] };
  }

  if (candidates.length === 1) {
    return {
      problem: `"${query}" is not a full category name. Did you mean ${describe(candidates[0])}?`,
    };
  }

  const otherType = entries.find(entry => entry.id === query.trim() || isNamed(entry));

  return {
    problem: otherType
      ? `"${otherType.fullName}" is not an expense category, so expenses can't be moved to it.`
      : `"${query}" is not a category of this household. Use an id or a full name from listCategories.`,
  };
};
