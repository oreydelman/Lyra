import { RHFSelect } from '@oreydelman/myui/inputs';
import { useTranslation } from 'react-i18next';

import CategoryOption from '@/components/features/categories/CategoryOption';
import { CategoryDto } from '@/types/Category';
import { getCategoryPath, keepSubsTogether } from '@/utils/entities/categoryTree';

interface ReviewCategorySelectProps {
  name: string;
  // May belong to another household than the one that is open, so names come from this list alone.
  categories: CategoryDto[];
}

const ReviewCategorySelect = ({ name, categories }: ReviewCategorySelectProps) => {
  const { t } = useTranslation('transactions');
  const { t: tCategories } = useTranslation('categories');
  const getPath = (category: CategoryDto) =>
    getCategoryPath(category, categories, ({ name: ownName }) => ownName, tCategories('general'));

  return (
    <RHFSelect
      name={name}
      label={t('review.columns.category')}
      required
      options={keepSubsTogether(categories).map(category => ({
        label: getPath(category),
        value: category._id,
        content: <CategoryOption category={category} name={getPath(category)} />,
      }))}
    />
  );
};

export default ReviewCategorySelect;
