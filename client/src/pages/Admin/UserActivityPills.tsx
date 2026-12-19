import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import RepeatIcon from '@mui/icons-material/Repeat';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Typography } from '@mui/material';
import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { AdminUserSummaryDto } from '@/types/Admin';

import UserActivityPillsSkeleton from './UserActivityPillsSkeleton';
import { getUserPillStyle, USER_PILL_HEIGHT } from './userPillStyle';

const PILLS = [
  { key: 'transactions', Icon: ReceiptLongOutlinedIcon },
  { key: 'recurring', Icon: RepeatIcon },
  { key: 'budgets', Icon: PaidOutlinedIcon },
  { key: 'goals', Icon: FlagOutlinedIcon },
  { key: 'investments', Icon: TrendingUpIcon },
  { key: 'households', Icon: GroupsOutlinedIcon },
] as const;

interface UserActivityPillsProps {
  summary: AdminUserSummaryDto | undefined;
}

const UserActivityPills = ({ summary }: UserActivityPillsProps) => {
  const { t } = useTranslation('admin');

  if (!summary) {
    return <UserActivityPillsSkeleton />;
  }

  const visiblePills = PILLS.filter(({ key }) => summary[key] > 0);

  if (visiblePills.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ minHeight: USER_PILL_HEIGHT }}>
        {t('userPreview.noData')}
      </Typography>
    );
  }

  return (
    <Row sx={{ flexWrap: 'wrap', gap: 1 }}>
      {visiblePills.map(({ key, Icon }) => (
        <Row
          key={key}
          spacing={0.75}
          alignItems="center"
          sx={{ ...getUserPillStyle(), bgcolor: 'action.hover' }}
        >
          <Icon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2" fontWeight={600}>
            {summary[key]}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t(`userPreview.pills.${key}`)}
          </Typography>
        </Row>
      ))}
    </Row>
  );
};

export default UserActivityPills;
