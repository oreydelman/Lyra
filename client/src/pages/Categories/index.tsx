import { usePageHeader, usePrimaryAction } from '@oreydelman/myui/shell';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import ManagementPage from '@/components/shared/management/ManagementPage';
import CategoriesDialogManager from '@/pages/Categories/CategoriesDialogManager';
import CategoriesPageContent from '@/pages/Categories/CategoriesPageContent';
import { CategoryDialog } from '@/pages/Categories/categoryDialog';
import { useCategoryMoves } from '@/pages/Categories/useCategoryMoves';

const Categories = () => {
  const { t } = useTranslation('categories');
  const [dialog, setDialog] = useState<CategoryDialog>();
  const moves = useCategoryMoves(setDialog);

  usePageHeader(t('pageTitle'));
  usePrimaryAction(() => setDialog({ kind: 'create', type: 'Expense' }));

  return (
    <ManagementPage title={t('pageTitle')}>
      <CategoriesPageContent openDialog={setDialog} moves={moves} />
      <CategoriesDialogManager dialog={dialog} closeDialog={() => setDialog(undefined)} />
    </ManagementPage>
  );
};

export default Categories;
