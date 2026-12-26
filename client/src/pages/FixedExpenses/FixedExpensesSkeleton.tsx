import { Box, Card, Divider, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryIconFrameSkeleton from '@/components/features/categories/CategoryIconFrameSkeleton';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import SkeletonText from '@/components/shared/ui/SkeletonText';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import CompactSummarySkeleton from '@/pages/FixedExpenses/CompactSummarySkeleton';
import GroupsSection from '@/pages/FixedExpenses/GroupsSection';
import {
  CHARGE_ICON_SIZE,
  CHARGE_ROW_HEIGHT,
  EXPENSE_ROW,
  getChargeListStyle,
  getGroupCardStyle,
  GROUP_ICON_SIZE,
  ROWS_ON_SMALL_SCREENS,
} from '@/pages/FixedExpenses/styles';
import WideSummarySkeleton from '@/pages/FixedExpenses/WideSummarySkeleton';

const GROUP_COUNT = 3;
const ROWS_ON_LARGE_SCREENS = 6;

// The classify prompt is left out: it's only shown when something is still unclassified.
const FixedExpensesSkeleton = () => {
  const { t } = useTranslation('fixedExpenses');
  const theme = useTheme();
  const isWide = useMediaQuery(theme.breakpoints.up('lg'));
  const isSmallScreen = useIsSmallScreen();
  const rowCount = isSmallScreen ? ROWS_ON_SMALL_SCREENS : ROWS_ON_LARGE_SCREENS;

  return (
    <>
      {isWide ? <WideSummarySkeleton groupCount={GROUP_COUNT} /> : <CompactSummarySkeleton />}
      <GroupsSection>
        {Array.from({ length: GROUP_COUNT }, (_, index) => (
          <Box key={index} sx={getGroupCardStyle()}>
            <ListRowSkeleton
              {...EXPENSE_ROW}
              icon={
                <Skeleton variant="circular" width={GROUP_ICON_SIZE} height={GROUP_ICON_SIZE} />
              }
              titleWidth="40%"
              subtitleWidth="55%"
            >
              <SkeletonText variant="h6" width={104} />
            </ListRowSkeleton>
          </Box>
        ))}
      </GroupsSection>
      <SectionLayout title={t('upcoming.title')}>
        <Card sx={getChargeListStyle()}>
          <Column divider={<Divider />}>
            {Array.from({ length: rowCount }, (_, index) => (
              <ListRowSkeleton
                key={index}
                {...EXPENSE_ROW}
                minHeight={CHARGE_ROW_HEIGHT}
                icon={<CategoryIconFrameSkeleton slotWidth={CHARGE_ICON_SIZE} />}
                titleWidth={110}
                subtitleWidth={70}
                valueWidth={56}
              />
            ))}
          </Column>
        </Card>
      </SectionLayout>
    </>
  );
};

export default FixedExpensesSkeleton;
