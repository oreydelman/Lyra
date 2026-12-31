import { type PaginationProps } from '@mui/material';
import { useTranslation } from 'react-i18next';

type PaginationItem = Parameters<NonNullable<PaginationProps['getItemAriaLabel']>>[0];

const ARROW_LABEL_KEYS: Partial<Record<PaginationItem, string>> = {
  first: 'firstPage',
  last: 'lastPage',
  next: 'nextPage',
  previous: 'previousPage',
};

export const usePaginationLabel = () => {
  const { t } = useTranslation('a11y');

  return (item: PaginationItem, page?: number | null, isSelected?: boolean) => {
    const arrowLabelKey = ARROW_LABEL_KEYS[item];

    if (arrowLabelKey) {
      return t(arrowLabelKey);
    }

    return t(isSelected ? 'currentPage' : 'goToPage', { page });
  };
};
