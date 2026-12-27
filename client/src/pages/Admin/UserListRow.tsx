import { ButtonBase, Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import { AdminUserDto } from '@/types/Admin';

import PremiumLabel from './PremiumLabel';
import { getUserRowButtonStyle, USER_ROW, USER_ROW_AVATAR_SIZE } from './styles';
import UserAvatar from './UserAvatar';
import { formatRelative, formatShortDate } from './userDisplay';

interface UserListRowProps {
  user: AdminUserDto;
  onOpen: () => void;
}

const UserListRow = ({ user, onOpen }: UserListRowProps) => {
  const { t } = useTranslation('admin');

  return (
    <ButtonBase onClick={onOpen} sx={getUserRowButtonStyle()}>
      <ListRowLayout
        {...USER_ROW}
        icon={<UserAvatar name={user.name} picture={user.picture} size={USER_ROW_AVATAR_SIZE} />}
        title={user.name}
        subtitle={t('allUsers.rowDetail', {
          usage: describeUsage(t, user),
          date: formatShortDate(user.createdAt),
        })}
        endAction={
          <Column alignItems="flex-end" sx={{ flexShrink: 0 }}>
            {user.lastActiveAt && (
              <Typography component="span" sx={{ fontSize: 13, color: 'text.secondary' }}>
                {formatRelative(user.lastActiveAt)}
              </Typography>
            )}
            {user.isPremium && <PremiumLabel />}
          </Column>
        }
      />
    </ButtonBase>
  );
};

const describeUsage = (t: TFunction<'admin'>, user: AdminUserDto) => {
  if (user.totalTransactions > 0) {
    return t('allUsers.transactionCount', { count: user.totalTransactions });
  }

  return t(user.hasCompletedOnboarding ? 'allUsers.noTransactions' : 'allUsers.notOnboarded');
};

export default UserListRow;
