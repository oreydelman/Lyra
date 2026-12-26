import { Column } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ENTITY_SECTION } from '@/components/shared/management/styles';
import SectionLayout from '@/components/shared/ui/SectionLayout';

interface CategoriesDesktopViewProps {
  expenseGrid: ReactNode;
  incomeGrid: ReactNode;
}

const CategoriesDesktopView = ({ expenseGrid, incomeGrid }: CategoriesDesktopViewProps) => {
  const { t } = useTranslation('categories');

  return (
    <Column spacing={3.5}>
      <SectionLayout {...ENTITY_SECTION} title={t('sections.Expense')}>
        {expenseGrid}
      </SectionLayout>
      <SectionLayout {...ENTITY_SECTION} title={t('sections.Income')}>
        {incomeGrid}
      </SectionLayout>
    </Column>
  );
};

export default CategoriesDesktopView;
