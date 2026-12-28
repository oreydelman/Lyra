import { useTranslation } from 'react-i18next';

import { useCategories } from '@/hooks/entities/useCategories';
import { CategoryDto } from '@/types/Category';
import { getCategoryDisplayName } from '@/utils/entities/category';
import { getCategoryPath } from '@/utils/entities/categoryTree';

// For wherever a category appears on its own: a sub is named together with its umbrella.
export const useCategoryPath = () => {
  const { t } = useTranslation('categories');
  const { categories } = useCategories();
  const getName = (category: CategoryDto) => getCategoryDisplayName(category, t);

  return (category: CategoryDto | null | undefined) =>
    category
      ? getCategoryPath(category, categories, getName, t('general'))
      : getCategoryDisplayName(category, t);
};
