import { Divider, Typography, useMediaQuery, useTheme } from '@mui/material';
import { ErrorState, SectionCard } from '@oreydelman/myui';
import { Column, ScrollableColumn } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AdminUserDto } from '@/types/Admin';

import ShowMoreButton from './ShowMoreButton';
import { getUsersListStyle } from './styles';
import { useAdminUsers } from './useAdminUsers';
import { countUserGroups } from './userGroups';
import UserGroupsFilter from './UserGroupsFilter';
import UserListRow from './UserListRow';
import UserPreviewDialog from './UserPreviewDialog';
import UsersCardSkeleton from './UsersCardSkeleton';
import UserSortMenu from './UserSortMenu';
import UsersTable from './UsersTable';
import UsersToolbar from './UsersToolbar';
import { useUserList } from './useUserList';

const NO_USERS: AdminUserDto[] = [];

interface UsersCardProps {
  activeWithTransactions?: number;
}

const UsersCard = ({ activeWithTransactions }: UsersCardProps) => {
  const { t } = useTranslation('admin');
  const theme = useTheme();
  const hasRoomForTable = useMediaQuery(theme.breakpoints.up('md'));
  const { data: users = NO_USERS, isLoading, isError, refetch } = useAdminUsers();
  const list = useUserList(users);
  const [openedUserId, setOpenedUserId] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (isLoading || activeWithTransactions === undefined) {
    return <UsersCardSkeleton hasRoomForTable={hasRoomForTable} />;
  }

  if (isError && users.length === 0) {
    return (
      <SectionCard title={t('allUsers.title')}>
        <ErrorState message={t('allUsers.error')} onRetry={refetch} />
      </SectionCard>
    );
  }

  const openUserPreview = (userId: string) => {
    setOpenedUserId(userId);
    setIsPreviewOpen(true);
  };

  return (
    <SectionCard
      title={t('allUsers.title')}
      action={
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
          {t('allUsers.groupsLabel')}
        </Typography>
      }
    >
      <UserGroupsFilter
        groups={countUserGroups(users, activeWithTransactions)}
        selectedGroup={list.selectedGroup}
        listedCount={list.listedGroupCount}
        onToggleGroup={list.toggleGroup}
      />

      <UsersToolbar
        search={list.search}
        onSearchChange={list.changeSearch}
        premiumCount={users.filter(user => user.isPremium).length}
        isPremiumOnly={list.isPremiumOnly}
        onTogglePremiumOnly={list.togglePremiumOnly}
        sortMenu={!hasRoomForTable && <UserSortMenu sort={list.sort} onChange={list.changeSort} />}
      />

      <ScrollableColumn sx={getUsersListStyle()}>
        {list.visibleUsers.length === 0 && (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
            {t('allUsers.empty')}
          </Typography>
        )}

        {list.visibleUsers.length > 0 && hasRoomForTable && (
          <UsersTable
            users={list.visibleUsers}
            sort={list.sort}
            onSortChange={list.changeSort}
            onOpenUser={openUserPreview}
          />
        )}

        {list.visibleUsers.length > 0 && !hasRoomForTable && (
          <Column divider={<Divider />}>
            {list.visibleUsers.map(user => (
              <UserListRow key={user.id} user={user} onOpen={() => openUserPreview(user.id)} />
            ))}
          </Column>
        )}

        {list.hasMoreUsers && <ShowMoreButton onClick={list.showMoreUsers} />}
      </ScrollableColumn>

      <UserPreviewDialog
        isOpen={isPreviewOpen}
        closeDialog={() => setIsPreviewOpen(false)}
        user={users.find(user => user.id === openedUserId) ?? null}
      />
    </SectionCard>
  );
};

export default UsersCard;
