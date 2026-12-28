import { ScrollableColumn } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import SectionLayout from '@/components/shared/ui/SectionLayout';
import SortToggle from '@/pages/CategoryTrends/SortToggle';
import { formatMonthTitle, TrendSort } from '@/utils/entities/categoryTrends';

interface TrendTransactionsSectionProps {
  month: string;
  sort: TrendSort;
  onSortChange: (sort: TrendSort) => void;
  children: ReactNode;
}

const TrendTransactionsSection = ({
  month,
  sort,
  onSortChange,
  children,
}: TrendTransactionsSectionProps) => {
  const { t } = useTranslation('categoryTrends');

  return (
    <SectionLayout
      title={t('transactions.title', { month: formatMonthTitle(month) })}
      action={<SortToggle value={sort} onChange={onSortChange} />}
      headerProps={{ flexWrap: 'wrap', rowGap: 1, columnGap: 2 }}
      sx={{ minHeight: 0, flex: 1 }}
    >
      <ScrollableColumn sx={{ minHeight: 0, flex: { md: 1 } }} spacing={1.5}>
        {children}
      </ScrollableColumn>
    </SectionLayout>
  );
};

export default TrendTransactionsSection;
