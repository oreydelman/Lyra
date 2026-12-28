import { listSubsOf } from '@lyra/shared';
import { useTranslation } from 'react-i18next';

import { buildGroupedItems } from '@/components/shared/inputs/MultiSelectChip/buildGroupedItems';
import { MultiSelectChipItem } from '@/components/shared/inputs/MultiSelectChip/MultiSelectChipList';
import { useCategories } from '@/hooks/entities/useCategories';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import CategoryFilterRow from '@/pages/Transactions/TransactionsFilters/CategoryFilterRow';
import { CategoryDto } from '@/types/Category';
import { isUmbrella, toWholeUmbrellaId } from '@/utils/entities/categoryTree';

export const useCategoryFilterItems = (query: string = ''): MultiSelectChipItem[] => {
  const { t } = useTranslation('transactions');
  const { t: tCategories } = useTranslation('categories');
  const { categories } = useCategories();
  const getCategoryName = useCategoryName();
  const getCategoryPath = useCategoryPath();
  const term = query.trim().toLowerCase();

  const matches = (category: CategoryDto) =>
    getCategoryName(category).toLowerCase().includes(term);

  const toItem = (category: CategoryDto, name: string, isIndented = false): MultiSelectChipItem => ({
    id: category._id,
    renderRow: () => (
      <CategoryFilterRow
        name={name}
        icon={category.icon}
        color={category.color}
        isIndented={isIndented}
      />
    ),
  });

  const toUmbrellaItems = (umbrella: CategoryDto): MultiSelectChipItem[] => {
    const subs = listSubsOf(categories, umbrella._id);

    // A sub found by its own name appears alone, so it carries its umbrella's name.
    if (!matches(umbrella)) {
      return subs.filter(matches).map(sub => toItem(sub, getCategoryPath(sub)));
    }

    return [
      {
        id: toWholeUmbrellaId(umbrella._id),
        renderRow: () => (
          <CategoryFilterRow
            name={getCategoryName(umbrella)}
            icon={umbrella.icon}
            color={umbrella.color}
            hint={t('filters.wholeCategory')}
            isBold
          />
        ),
      },
      ...subs.map(sub => toItem(sub, getCategoryName(sub), true)),
      {
        id: umbrella._id,
        renderRow: () => (
          <CategoryFilterRow name={tCategories('general')} icon="MoreHoriz" isIndented />
        ),
      },
    ];
  };

  const listItems = (isShown: (category: CategoryDto) => boolean) =>
    categories
      .filter(category => !category.parentId && isShown(category))
      .flatMap(category => {
        if (isUmbrella(categories, category._id)) {
          return toUmbrellaItems(category);
        }

        return matches(category) ? [toItem(category, getCategoryName(category))] : [];
      });

  return buildGroupedItems([
    { label: t('typeToggle.expenses'), items: listItems(({ type }) => type !== 'Income') },
    { label: t('typeToggle.income'), items: listItems(({ type }) => type === 'Income') },
  ]);
};
