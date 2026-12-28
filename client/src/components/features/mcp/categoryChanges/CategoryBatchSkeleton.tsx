import { Skeleton } from '@mui/material';

import CategoryBatchLayout from '@/components/features/mcp/categoryChanges/CategoryBatchLayout';
import { BATCH_HEADER_ROW } from '@/components/features/mcp/categoryChanges/styles';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';

const ICON_SIZE = 24;
const BUTTON_HEIGHT = 36;

const CategoryBatchSkeleton = () => (
  <CategoryBatchLayout
    header={
      <ListRowSkeleton
        {...BATCH_HEADER_ROW}
        icon={<Skeleton variant="rounded" width={ICON_SIZE} height={ICON_SIZE} />}
        titleWidth={112}
        subtitleWidth={160}
      />
    }
    action={<Skeleton variant="rounded" height={BUTTON_HEIGHT} sx={{ mt: 1.5, borderRadius: 2 }} />}
  />
);

export default CategoryBatchSkeleton;
