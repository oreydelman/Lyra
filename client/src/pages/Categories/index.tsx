import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import PageLayout from '@/components/shared/layout/page/PageLayout';
import { usePageHeader } from '@/components/shared/layout/PageHeaderContext';
import CategoriesDialogManager from '@/pages/Categories/CategoriesDialogManager';
import CategoriesPageContent from '@/pages/Categories/CategoriesPageContent';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

const Categories = () => {
  const { t } = useTranslation('categories');
  const [createType, setCreateType] = useState<CreatableCategoryType>();
  const [selectedCategory, setSelectedCategory] = useState<CategoryDto>();

  usePageHeader(t('pageTitle'));

  const closeCreateDialog = () => setCreateType(undefined);
  const closeEditDialog = () => setSelectedCategory(undefined);

  return (
    <PageLayout>
      <CategoriesPageContent
        selectCategory={setSelectedCategory}
        openCreateDialog={setCreateType}
      />
      <CategoriesDialogManager
        createType={createType}
        selectedCategory={selectedCategory}
        onCloseCreate={closeCreateDialog}
        onCloseEdit={closeEditDialog}
      />
    </PageLayout>
  );
};

export default Categories;
