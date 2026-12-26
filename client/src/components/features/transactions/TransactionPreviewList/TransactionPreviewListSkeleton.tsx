import { Column } from '@oreydelman/myui/layout';

import { PREVIEW_ROW } from '@/components/features/transactions/TransactionPreviewList/styles';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SkeletonText from '@/components/shared/ui/SkeletonText';

interface TransactionPreviewListSkeletonProps {
  rowCount: number;
  hasMore?: boolean;
}

const TransactionPreviewListSkeleton = ({
  rowCount,
  hasMore = false,
}: TransactionPreviewListSkeletonProps) => (
  <Column spacing={1}>
    {Array.from({ length: rowCount }, (_, index) => (
      <ListRowSkeleton
        key={index}
        {...PREVIEW_ROW}
        titleWidth={88}
        subtitleWidth={144}
        valueWidth={56}
      />
    ))}
    {hasMore && <SkeletonText variant="caption" width={104} />}
  </Column>
);

export default TransactionPreviewListSkeleton;
