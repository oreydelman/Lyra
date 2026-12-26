import PersonRemoveOutlinedIcon from '@mui/icons-material/PersonRemoveOutlined';
import { Chip, IconButton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import RemoveMemberDialog from '@/components/features/users/SettingsModal/RemoveMemberDialog';
import { MEMBER_ROW, MEMBERS_SECTION } from '@/components/features/users/SettingsModal/styles';
import ListRowLayout from '@/components/shared/ui/ListRowLayout';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import { useAuth } from '@/providers/AuthProvider';
import { WorkspaceMemberView } from '@/types/Workspace';

interface HouseholdMembersListProps {
  workspaceId: string;
  members: WorkspaceMemberView[];
  canRemoveMembers: boolean;
}

const HouseholdMembersList = ({
  workspaceId,
  members,
  canRemoveMembers,
}: HouseholdMembersListProps) => {
  const { t } = useTranslation('user');
  const { user } = useAuth();
  const [pendingRemoval, setPendingRemoval] = useState<WorkspaceMemberView | null>(null);

  return (
    <>
      <SectionLayout {...MEMBERS_SECTION} title={t('sharedHousehold.list.membersTitle')}>
        <Column spacing={0.75}>
          {members.map(member => {
            const isYou = user?._id === member.userId;
            const isOwner = member.role === 'owner';

            return (
              <ListRowLayout
                key={member.userId}
                {...MEMBER_ROW}
                title={
                  <>
                    {member.name}
                    {isYou && t('sharedHousehold.list.youSuffix')}
                  </>
                }
                subtitle={member.email}
                endAction={
                  <>
                    <Chip
                      label={t(`sharedHousehold.list.${isOwner ? 'roleOwner' : 'roleMember'}`)}
                      size="small"
                      color={isOwner ? 'primary' : 'default'}
                      variant={isOwner ? 'filled' : 'outlined'}
                      sx={{ flexShrink: 0 }}
                    />
                    {canRemoveMembers && !isYou && !isOwner && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setPendingRemoval(member)}
                        aria-label={t('sharedHousehold.remove.ariaLabel')}
                        sx={{ flexShrink: 0 }}
                      >
                        <PersonRemoveOutlinedIcon fontSize="small" />
                      </IconButton>
                    )}
                  </>
                }
              />
            );
          })}
        </Column>
      </SectionLayout>
      {pendingRemoval && (
        <RemoveMemberDialog
          isOpen
          closeDialog={() => setPendingRemoval(null)}
          workspaceId={workspaceId}
          memberUserId={pendingRemoval.userId}
          memberName={pendingRemoval.name}
        />
      )}
    </>
  );
};

export default HouseholdMembersList;
