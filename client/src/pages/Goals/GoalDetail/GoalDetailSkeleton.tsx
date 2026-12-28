import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Box, Divider, IconButton, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryIconFrame from '@/components/features/categories/CategoryIconFrame';
import CategoryIconFrameSkeleton from '@/components/features/categories/CategoryIconFrameSkeleton';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import GoalDetailHeader from '@/pages/Goals/GoalDetail/GoalDetailHeader';
import GoalNumbersStrip from '@/pages/Goals/GoalDetail/GoalNumbersStrip';
import GoalSectionCard from '@/pages/Goals/GoalDetail/GoalSectionCard';
import { CONTRIBUTION_ROW, PROJECTION_CHART_HEIGHT } from '@/pages/Goals/GoalDetail/styles';
import { getGoalColor } from '@/pages/Goals/utils/goalColor';
import type { GoalDto } from '@/types/Goal';
import { getMorphProps } from '@/utils/morphIntoPage';

const MONTH_ROWS = 3;

interface GoalDetailSkeletonProps {
  goal?: GoalDto;
}

const GoalDetailSkeleton = ({ goal }: GoalDetailSkeletonProps) => {
  const { t } = useTranslation('goals');

  return (
    <Column spacing={2} inert {...(goal && getMorphProps(goal._id))}>
      <GoalDetailHeader
        icon={
          goal ? (
            <CategoryIconFrame icon={goal.icon ?? undefined} color={getGoalColor(goal)} />
          ) : (
            <CategoryIconFrameSkeleton />
          )
        }
        name={goal?.name ?? <Skeleton width={144} />}
        menu={
          <IconButton disabled>
            <MoreVertIcon />
          </IconButton>
        }
      />
      {/* The headline is one sentence: it fits one line on desktop and wraps on a phone. */}
      <Box>
        <SkeletonText variant="h5" width="100%" sx={{ maxWidth: 560 }} />
        <SkeletonText variant="h5" width="80%" sx={{ display: { md: 'none' } }} />
      </Box>
      <GoalNumbersStrip
        current={<Skeleton width={72} />}
        target={<Skeleton width={72} />}
        monthly={<Skeleton width={72} />}
      />
      <GoalSectionCard title={t('chart.title')}>
        <Skeleton variant="rounded" height={PROJECTION_CHART_HEIGHT} />
      </GoalSectionCard>
      <GoalSectionCard title={t('contributions.title')}>
        <Column divider={<Divider />}>
          {Array.from({ length: MONTH_ROWS }, (_, index) => (
            <ListRowLayout
              key={index}
              {...CONTRIBUTION_ROW}
              title={<Skeleton width={88} />}
              value={<Skeleton width={64} />}
            />
          ))}
        </Column>
      </GoalSectionCard>
    </Column>
  );
};

export default GoalDetailSkeleton;
