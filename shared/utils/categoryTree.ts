// One level only: an umbrella is any category that at least one other category points to.
// Expenses saved on the umbrella itself are shown inside it as "general", which is never stored.
interface CategoryNode {
  _id: unknown;
  name: string;
  parentId?: unknown;
}

export const CATEGORY_PATH_SEPARATOR = ' · ';
export const MAX_CATEGORY_NAME_LENGTH = 30;

const GENERAL_NAME_HE = 'כללי';
const GENERAL_NAME_EN = 'General';
const HEBREW_LETTER = /[\u0590-\u05FF]/;

const normalizeName = (name: string) => name.trim().toLocaleLowerCase();

export const isGeneralName = (name: string) =>
  [GENERAL_NAME_HE, GENERAL_NAME_EN].map(normalizeName).includes(normalizeName(name));

export const generalNameFor = (umbrellaName: string) =>
  HEBREW_LETTER.test(umbrellaName) ? GENERAL_NAME_HE : GENERAL_NAME_EN;

export const joinCategoryPath = (umbrellaName: string, subName: string) =>
  `${umbrellaName}${CATEGORY_PATH_SEPARATOR}${subName}`;

const idOf = (id: unknown) => (id ? String(id) : null);

export const getParentId = (category: { parentId?: unknown } | null | undefined) =>
  idOf(category?.parentId);

export const collectUmbrellaIds = (categories: { parentId?: unknown }[]) =>
  new Set(categories.map(getParentId).filter((id): id is string => id !== null));

export const listSubsOf = <T extends CategoryNode>(categories: T[], umbrellaId: unknown) =>
  categories.filter(category => getParentId(category) === String(umbrellaId));

// Picking an umbrella means everything in it; picking a sub means only that sub.
export const expandUmbrellaIds = (categories: CategoryNode[], ids: string[]) => [
  ...new Set(ids.flatMap(id => [id, ...listSubsOf(categories, id).map(sub => String(sub._id))])),
];

const fitName = (base: string, suffix: string) =>
  `${base.slice(0, MAX_CATEGORY_NAME_LENGTH - suffix.length)}${suffix}`;

// A sub that becomes a regular category again may meet a regular category with the same name.
export const nameOutsideUmbrella = (
  name: string,
  umbrellaName: string,
  takenNames: string[]
): string => {
  const taken = new Set(takenNames);

  if (!taken.has(name)) {
    return name;
  }

  const withUmbrella = fitName(name, ` (${umbrellaName.slice(0, 14)})`);

  if (!taken.has(withUmbrella)) {
    return withUmbrella;
  }

  const attempts = Array.from({ length: takenNames.length + 1 }, (_, index) =>
    fitName(name, ` (${index + 2})`)
  );

  return attempts.find(attempt => !taken.has(attempt))!;
};
