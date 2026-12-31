import { Box, Pagination, PaginationProps } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { usePaginationLabel } from '@/hooks/common/usePaginationLabel';

const CardsPagination = (props: PaginationProps) => {
  const { t } = useTranslation('a11y');
  const getPageLabel = usePaginationLabel();

  return (
    <Box display="flex" justifyContent="center" py={2} sx={{ flexShrink: 0 }}>
      <Pagination
        color="primary"
        shape="rounded"
        aria-label={t('pagination')}
        getItemAriaLabel={getPageLabel}
        {...props}
      />
    </Box>
  );
};

export default CardsPagination;
