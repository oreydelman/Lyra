import { Skeleton } from '@mui/material';

import ListRowLayout, { ListRowLayoutProps } from '@/components/shared/ui/ListRowLayout';

interface ListRowSkeletonProps extends Omit<ListRowLayoutProps, 'title' | 'subtitle' | 'value'> {
  titleWidth?: number | string;
  subtitleWidth?: number | string;
  valueWidth?: number;
}

// Any ListRowLayout while its texts load. Pass the same style constant as the real row.
const ListRowSkeleton = ({
  titleWidth = 96,
  subtitleWidth,
  valueWidth,
  ...rowProps
}: ListRowSkeletonProps) => (
  <ListRowLayout
    {...rowProps}
    title={<Skeleton width={titleWidth} />}
    subtitle={subtitleWidth && <Skeleton width={subtitleWidth} />}
    value={valueWidth && <Skeleton width={valueWidth} />}
  />
);

export default ListRowSkeleton;
