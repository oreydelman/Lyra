import { usePageHeader, usePrimaryAction } from '@oreydelman/myui/shell';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import ManagementPage from '@/components/shared/management/ManagementPage';
import CategoriesDialogManager from '@/pages/Categories/CategoriesDialogManager';
import CategoriesPageContent from '@/pages/Categories/CategoriesPageContent';
import { CategoryDto, CreatableCategoryType } from '@/types/Category';

const Categories = () => {
  const { t } = useTranslation('categories');
  const [createType, setCreateType] = useState<CreatableCategoryType>();
  const [selectedCategory, setSelectedCategory] = useState<CategoryDto>();

  usePageHeader(t('pageTitle'));
  usePrimaryAction(() => setCreateType('Expense'));

  const closeCreateDialog = () => setCreateType(undefined);
  const closeEditDialog = () => setSelectedCategory(undefined);

  return (
    <ManagementPage title={t('pageTitle')} subtitle={t('subtitle')}>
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
    </ManagementPage>
  );
};

export default Categories;
