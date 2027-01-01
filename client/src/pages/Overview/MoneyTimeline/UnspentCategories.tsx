import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useCurrencyFormatter } from '@/hooks/business/useCurrencyFormatter';
import { DETAIL_TEXT } from '@/pages/Overview/MoneyTimeline/styles';
import { UnspentCategoryDto } from '@/types/CashTimeline';
import { getCategoryDisplayName } from '@/utils/entities/category';

const SHOWN_CATEGORIES = 4;

// The server sends them largest first.
const UnspentCategories = ({ categories }: { categories: UnspentCategoryDto[] }) => {
  const { t } = useTranslation('overview');
  const { t: tCategories } = useTranslation('categories');
  const formatAmount = useCurrencyFormatter();
  const hiddenCount = categories.length - SHOWN_CATEGORIES;

  const parts = categories
    .slice(0, SHOWN_CATEGORIES)
    .map(category => `${getCategoryDisplayName(category, tCategories)} ${formatAmount(category.amount)}`);

  return (
    <Typography {...DETAIL_TEXT} color="text.secondary">
      {[
        ...parts,
        ...(hiddenCount > 0 ? [t('timeline.bill.moreCategories', { count: hiddenCount })] : []),
      ].join(' · ')}
    </Typography>
  );
};

export default UnspentCategories;
