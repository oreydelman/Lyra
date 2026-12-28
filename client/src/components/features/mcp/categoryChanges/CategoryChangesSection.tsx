import { Button, CircularProgress, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryBatchCard from '@/components/features/mcp/categoryChanges/CategoryBatchCard';
import CategoryBatchSkeleton from '@/components/features/mcp/categoryChanges/CategoryBatchSkeleton';
import CategoryChangesEmptyState from '@/components/features/mcp/categoryChanges/CategoryChangesEmptyState';
import { CATEGORY_CHANGES_SECTION } from '@/components/features/mcp/categoryChanges/styles';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { useMcpCategoryBatches } from '@/hooks/entities/useMcpCategoryBatches';

// Everyone in the household sees these, also someone who never connected an AI.
const CategoryChangesSection = ({ hasConnections }: { hasConnections: boolean }) => {
  const { t } = useTranslation('mcp');
  const history = useMcpCategoryBatches();
  const isEmpty = history.isSuccess && history.batches.length === 0;

  // With no connection either, the screen already says how to start.
  if (isEmpty && !hasConnections) {
    return null;
  }

  return (
    <SectionLayout {...CATEGORY_CHANGES_SECTION} title={t('categoryChanges.title')}>
      {history.isPending && <CategoryBatchSkeleton />}

      {history.isError && (
        <Row spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="body2" color="error">
            {t('categoryChanges.loadError')}
          </Typography>
          <Button size="small" onClick={() => history.refetch()}>
            {t('categoryChanges.retry')}
          </Button>
        </Row>
      )}

      {isEmpty && <CategoryChangesEmptyState />}

      {history.batches.length > 0 && (
        <Column spacing={1.5}>
          {history.batches.map((batch, index) => (
            <CategoryBatchCard key={batch.id} batch={batch} isOpenAtFirst={index === 0} />
          ))}
        </Column>
      )}

      {history.hasNextPage && (
        <Button
          onClick={() => history.fetchNextPage()}
          disabled={history.isFetchingNextPage}
          startIcon={
            history.isFetchingNextPage ? <CircularProgress size={16} color="inherit" /> : undefined
          }
          sx={{ alignSelf: 'center' }}
        >
          {t('categoryChanges.showMore')}
        </Button>
      )}
    </SectionLayout>
  );
};

export default CategoryChangesSection;
