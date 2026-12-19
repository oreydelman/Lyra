import { USER_ROLES } from '@lyra/shared';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { Avatar, Chip, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { AdminUserDto } from '@/types/Admin';

import { formatDate, formatRelative, getInitials } from './userDisplay';

interface UserPreviewHeaderProps {
  user: AdminUserDto;
}

const UserPreviewHeader = ({ user }: UserPreviewHeaderProps) => {
  const { t } = useTranslation('admin');

  const isAdmin = user.role === USER_ROLES.ADMIN;
  const hasAnalyticsConsent = user.analyticsConsent === 'accepted';

  return (
    <Row spacing={2.5} alignItems="center">
      <Avatar
        src={user.picture || undefined}
        sx={theme => ({
          width: 104,
          height: 104,
          flexShrink: 0,
          fontSize: 36,
          bgcolor: 'primary.main',
          boxShadow: `0 0 0 3px ${theme.palette.background.paper}, 0 0 0 5px ${theme.palette.primary.main}`,
        })}
      >
        {getInitials(user.name)}
      </Avatar>

      <Column spacing={1} sx={{ minWidth: 0, flex: 1 }}>
        <Column>
          <Typography variant="h6" fontWeight={600} noWrap>
            {user.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            <bdi>{user.email}</bdi>
          </Typography>
        </Column>

        <Row spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
          <Chip
            size="small"
            color={isAdmin ? 'primary' : 'default'}
            label={t(`userPreview.role.${user.role}`)}
          />
          {user.isPremium && <Chip size="small" color="secondary" label={t('userPreview.premium')} />}
          <Chip
            size="small"
            icon={<CalendarMonthOutlinedIcon />}
            label={t('userPreview.joined', { date: formatDate(user.createdAt) })}
          />
        </Row>

        {hasAnalyticsConsent && user.lastActiveAt && (
          <Row spacing={0.75} alignItems="center">
            <Row
              sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }}
              aria-hidden
            >
              {null}
            </Row>
            <Typography variant="body2" color="success.main">
              {t('userPreview.lastActive', { time: formatRelative(user.lastActiveAt) })}
            </Typography>
          </Row>
        )}

        {!hasAnalyticsConsent && (
          <Row spacing={0.75} alignItems="center">
            <VisibilityOffOutlinedIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {t('userPreview.noAnalytics')}
            </Typography>
          </Row>
        )}
      </Column>
    </Row>
  );
};

export default UserPreviewHeader;
