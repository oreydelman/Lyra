import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import {
  ALLOCATION_DONUT,
  ALLOCATION_ROW,
  ALLOCATION_SECTION,
  getDonutSkeletonStyle,
  SMALL_TEXT_STYLE,
} from '@/pages/Investments/styles';

const AllocationSkeleton = () => {
  const { t } = useTranslation('investments');

  return (
    <SectionLayout {...ALLOCATION_SECTION} title={t('allocation.title')}>
      <Row spacing={2} alignItems="center" justifyContent="space-between">
        <Column spacing={0.25}>
          <ListRowSkeleton
            {...ALLOCATION_ROW}
            icon={<Skeleton variant="circular" width={8} height={8} sx={{ flexShrink: 0 }} />}
            titleWidth={72}
          />
          <SkeletonText sx={SMALL_TEXT_STYLE} width={104} />
        </Column>
        <Skeleton
          variant="circular"
          width={ALLOCATION_DONUT.size}
          height={ALLOCATION_DONUT.size}
          sx={getDonutSkeletonStyle()}
        />
      </Row>
    </SectionLayout>
  );
};

export default AllocationSkeleton;
