import {
  collectUmbrellaIds,
  expandUmbrellaIds,
  generalNameFor,
  getParentId,
  joinCategoryPath,
} from '@lyra/shared';

import type { IAccount } from '../../models/Account';
import type { ICategory } from '../../models/Category';
import type { IPaymentMethod } from '../../models/PaymentMethod';
import { loadReferenceData } from '../readModel';
import { ToolInputError } from './toolKit';

interface NamedItem {
  id: string;
  name: string;
}

export interface CategoryPlace {
  umbrella: string;
  subCategory: string;
}

interface CategoryItem extends NamedItem {
  type: ICategory['type'];
  // The name without its umbrella, which is enough as long as only one category carries it.
  shortName: string;
}

// What a category name stands for: an umbrella by its name is everything in it, while its general
// expenses alone have a name of their own.
export interface CategorySelection {
  id: string;
  scope: 'category' | 'umbrella' | 'general';
  ids: string[];
}

interface CategoryChoice extends NamedItem {
  shortName: string;
  selection: CategorySelection;
}

export interface WorkspaceReference {
  accounts: Array<NamedItem & { account: IAccount }>;
  categories: CategoryItem[];
  categoryChoices: CategoryChoice[];
  paymentMethods: Array<NamedItem & { type: IPaymentMethod['type'] }>;
  nameOf: (id: unknown) => string | null;
  // Null for a category that isn't part of an umbrella.
  placeOf: (categoryId: unknown) => CategoryPlace | null;
}

const paymentMethodName = (method: IPaymentMethod) =>
  method.name?.trim() || method.key || method.type;

export const loadReference = async (workspaceId: string): Promise<WorkspaceReference> => {
  const { accounts, categories, paymentMethods } = await loadReferenceData(workspaceId);

  const places = locateCategories(categories);
  const reference = {
    accounts: accounts.map(account => ({ id: String(account._id), name: account.name, account })),
    categories: categories.map(category => ({
      id: String(category._id),
      name: fullNameOf(category, categories),
      shortName: category.name,
      type: category.type,
    })),
    categoryChoices: listCategoryChoices(categories),
    paymentMethods: paymentMethods.map(method => ({
      id: String(method._id),
      name: paymentMethodName(method),
      type: method.type,
    })),
  };
  const namesById = new Map<string, string>(
    [...reference.accounts, ...reference.categories, ...reference.paymentMethods].map(item => [
      item.id,
      item.name,
    ])
  );

  // An expense on the umbrella itself is named as its general part, not as the whole umbrella.
  for (const [id, { umbrella, subCategory }] of places) {
    namesById.set(id, joinCategoryPath(umbrella, subCategory));
  }

  return {
    ...reference,
    nameOf: id => (id ? (namesById.get(String(id)) ?? null) : null),
    placeOf: id => places.get(String(id)) ?? null,
  };
};

const umbrellaOf = (category: ICategory, categories: ICategory[]) =>
  categories.find(other => String(other._id) === getParentId(category));

const fullNameOf = (category: ICategory, categories: ICategory[]) => {
  const umbrella = umbrellaOf(category, categories);

  return umbrella ? joinCategoryPath(umbrella.name, category.name) : category.name;
};

const locateCategories = (categories: ICategory[]): Map<string, CategoryPlace> => {
  const umbrellaIds = collectUmbrellaIds(categories);
  const places = new Map<string, CategoryPlace>();

  for (const category of categories) {
    const id = String(category._id);
    const umbrella = umbrellaOf(category, categories);

    if (umbrella) {
      places.set(id, { umbrella: umbrella.name, subCategory: category.name });
    } else if (umbrellaIds.has(id)) {
      places.set(id, { umbrella: category.name, subCategory: generalNameFor(category.name) });
    }
  }

  return places;
};

const listCategoryChoices = (categories: ICategory[]): CategoryChoice[] => {
  const umbrellaIds = collectUmbrellaIds(categories);

  return categories.flatMap<CategoryChoice>(category => {
    const id = String(category._id);
    const choice: CategoryChoice = {
      id,
      name: fullNameOf(category, categories),
      shortName: category.name,
      selection: { id, scope: 'category', ids: [id] },
    };

    if (!umbrellaIds.has(id)) {
      return [choice];
    }

    const generalName = generalNameFor(category.name);

    return [
      {
        ...choice,
        selection: { id, scope: 'umbrella', ids: expandUmbrellaIds(categories, [id]) },
      },
      {
        ...choice,
        name: joinCategoryPath(category.name, generalName),
        shortName: generalName,
        selection: { id, scope: 'general', ids: [id] },
      },
    ];
  });
};

const PATH_SEPARATOR = /\s*[·>/]\s*/g;

const normalize = (value: string) =>
  value.trim().toLocaleLowerCase().replace(PATH_SEPARATOR, ' · ');

const resolveOne = (kind: string, query: string, items: NamedItem[]): string => {
  const wanted = normalize(query);
  const exact = items.filter(item => normalize(item.name) === wanted);

  if (exact.length === 1) {
    return exact[0].id;
  }

  const partial = items.filter(item => normalize(item.name).includes(wanted));

  if (partial.length === 1) {
    return partial[0].id;
  }

  const available = items.map(item => item.name).join(', ');
  const problem = partial.length > 1 ? 'matches several' : 'matches no';

  throw new ToolInputError(`"${query}" ${problem} ${kind}. Available ${kind}: ${available}`);
};

export const resolveNames = (kind: string, names: string[] | undefined, items: NamedItem[]) =>
  names?.length ? [...new Set(names.map(name => resolveOne(kind, name, items)))] : undefined;

export const resolveName = (kind: string, name: string | undefined, items: NamedItem[]) =>
  name ? resolveOne(kind, name, items) : undefined;

const resolveCategory = (
  query: string,
  choices: CategoryChoice[]
): CategorySelection => {
  const wanted = normalize(query);
  const matching = [
    choices.filter(choice => choice.id === query.trim()),
    choices.filter(choice => normalize(choice.name) === wanted),
    choices.filter(choice => normalize(choice.shortName) === wanted),
    choices.filter(choice => normalize(choice.shortName).includes(wanted)),
    choices.filter(choice => normalize(choice.name).includes(wanted)),
  ].find(matches => matches.length > 0);

  // The id of an umbrella also finds its general part, which comes second.
  if (matching && (matching.length === 1 || matching[0].id === query.trim())) {
    return matching[0].selection;
  }

  const options = (matching ?? choices).map(choice => choice.name).join(', ');

  throw new ToolInputError(
    matching
      ? `"${query}" matches several categories. Use one of these full names: ${options}`
      : `"${query}" matches no categories. Available categories: ${options}`
  );
};

export const resolveCategories = (names: string[] | undefined, reference: WorkspaceReference) =>
  names?.length
    ? names.map(name => resolveCategory(name, reference.categoryChoices))
    : undefined;

export const collectCategoryIds = (selections: CategorySelection[] | undefined) =>
  selections && [...new Set(selections.flatMap(selection => selection.ids))];
