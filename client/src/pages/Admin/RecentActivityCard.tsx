import { Typography, useMediaQuery, useTheme } from '@mui/material';
import { SectionCard } from '@oreydelman/myui';
import { useIsMobile } from '@oreydelman/myui/hooks';
import { ScrollableColumn } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import SkeletonText from '@/components/shared/ui/SkeletonText';
import { AnalyticsOverviewDto } from '@/types/Admin';

import ActivityFeed from './ActivityFeed';
import { getActivityCardStyle, getActivitySummaryStyle, getCardListStyle } from './styles';

const PHONE_GROUP_COUNT = 6;
const DESKTOP_GROUP_COUNT = 12;

interface RecentActivityCardProps {
  overview?: AnalyticsOverviewDto;
}

const RecentActivityCard = ({ overview }: RecentActivityCardProps) => {
  const { t } = useTranslation('admin');
  const theme = useTheme();
  const isBesideUsers = useMediaQuery(theme.breakpoints.up('lg'));
  const isPhone = useIsMobile();

  const activeSummary = overview ? (
    <Typography sx={getActivitySummaryStyle()}>
      {t('recent.activeSummary', { day: overview.dau, week: overview.wau })}
    </Typography>
  ) : (
    <SkeletonText width={160} sx={getActivitySummaryStyle()} />
  );

  return (
    <SectionCard
      title={t('recent.title')}
      sx={getActivityCardStyle()}
      action={!isPhone && activeSummary}
    >
      {isPhone && activeSummary}

      <ScrollableColumn sx={getCardListStyle()}>
        <ActivityFeed initialGroupCount={isBesideUsers ? DESKTOP_GROUP_COUNT : PHONE_GROUP_COUNT} />
      </ScrollableColumn>
    </SectionCard>
  );
};

export default RecentActivityCard;
