import { TFunction } from 'i18next';
import { ReactNode } from 'react';

import CategoryOption from '@/components/features/categories/CategoryOption';
import { CategoryDto } from '@/types/Category';
import { getCategoryDisplayName } from '@/utils/entities/category';
import {
  CategoryTreeRow,
  getCategoryPath,
  listCategoryTree,
} from '@/utils/entities/categoryTree';

export interface CategoryOptionItem {
  // A frequent sub is listed twice, so its category id alone can't be the key.
  key: string;
  value: string;
  content: ReactNode;
}

export interface CategoryOptionGroup {
  label: string;
  options: CategoryOptionItem[];
}

const byUsage = (a: CategoryDto, b: CategoryDto) => (b.usageCount ?? 0) - (a.usageCount ?? 0);

export const buildCategoryGroups = (
  categories: CategoryDto[],
  tCategories: TFunction<'categories'>
): CategoryOptionGroup[] => {
  const getName = (category: CategoryDto) => getCategoryDisplayName(category, tCategories);
  const getPath = (category: CategoryDto) =>
    getCategoryPath(category, categories, getName, tCategories('general'));

  const toTreeOption = ({ category, name, isUmbrella, isSub }: CategoryTreeRow) => ({
    key: category._id,
    value: category._id,
    content: (
      <CategoryOption
        category={category}
        name={name}
        isIndented={isSub}
        isBold={isUmbrella}
        hint={isUmbrella ? tCategories('general') : undefined}
      />
    ),
  });

  const nonSavings = categories.filter(({ type }) => type !== 'Savings');
  const savings = categories.filter(({ type }) => type === 'Savings');
  const frequent = nonSavings
    .filter(({ isFrequent }) => isFrequent)
    .sort((a, b) => byUsage(a, b) || getPath(a).localeCompare(getPath(b)));
  // An umbrella and its subs stay together in the list, also when one of them is frequent.
  const rest = listCategoryTree(nonSavings, getName).filter(
    ({ category, isSub, isUmbrella }) => isSub || isUmbrella || !category.isFrequent
  );

  const groups: CategoryOptionGroup[] = [
    {
      label: tCategories('groups.frequent'),
      options: frequent.map(category => ({
        key: `frequent-${category._id}`,
        value: category._id,
        content: <CategoryOption category={category} name={getPath(category)} />,
      })),
    },
    {
      label: frequent.length > 0 ? tCategories('groups.all') : '',
      options: rest.map(toTreeOption),
    },
    {
      label: tCategories('groups.savings'),
      options: listCategoryTree(savings, getName).map(toTreeOption),
    },
  ];

  return groups.filter(({ options }) => options.length > 0);
};
