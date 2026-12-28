import CreateSharedHouseholdDialog from '@/components/features/users/SettingsModal/CreateSharedHouseholdDialog';
import HouseholdIconFrame from '@/components/features/users/SettingsModal/HouseholdIconFrame';
import HouseholdMembersList from '@/components/features/users/SettingsModal/HouseholdMembersList';
import InvitePartnerForm from '@/components/features/users/SettingsModal/InvitePartnerForm';
import LeaveWorkspaceDialog from '@/components/features/users/SettingsModal/LeaveWorkspaceDialog';
import PendingInvitationsList from '@/components/features/users/SettingsModal/PendingInvitationsList';
import SharedHouseholdCardLayout from '@/components/features/users/SettingsModal/SharedHouseholdCardLayout';
import { HOUSEHOLD_ICON_SIZE } from '@/components/features/users/SettingsModal/styles';
import { useOpen } from '@/hooks/common/useOpen';
import { useAuth } from '@/providers/AuthProvider';
import { WorkspaceListItemDto } from '@/types/Workspace';

const MAX_WORKSPACE_MEMBERS = 2;

interface SharedHouseholdCardProps {
  item: WorkspaceListItemDto;
}

const SharedHouseholdCard = ({ item }: SharedHouseholdCardProps) => {
  const { user } = useAuth();
  const [isEditOpen, openEdit, closeEdit] = useOpen();
  const [isLeaveOpen, openLeave, closeLeave] = useOpen();

  const filledSlots = item.memberCount + item.pendingInvitations.length;
  const isFull = filledSlots >= MAX_WORKSPACE_MEMBERS;
  const isOwner = item.role === 'owner';
  const currentUserIsMember = item.members.some(m => m.userId === user?._id);

  return (
    <>
      <SharedHouseholdCardLayout
        onEdit={openEdit}
        icon={<HouseholdIconFrame icon={item.workspace.icon} size={HOUSEHOLD_ICON_SIZE} />}
        name={item.workspace.name}
        members={
          <HouseholdMembersList
            workspaceId={item.workspace._id}
            members={item.members}
            canRemoveMembers={isOwner}
          />
        }
        invitations={
          <>
            <InvitePartnerForm workspaceId={item.workspace._id} isFull={isFull} />
            {item.pendingInvitations.length > 0 && (
              <PendingInvitationsList
                workspaceId={item.workspace._id}
                pendingInvitations={item.pendingInvitations}
              />
            )}
          </>
        }
        canLeave={currentUserIsMember}
        onLeave={openLeave}
      />

      {isEditOpen && (
        <CreateSharedHouseholdDialog
          isOpen={isEditOpen}
          closeDialog={closeEdit}
          workspace={item.workspace}
        />
      )}

      {isLeaveOpen && (
        <LeaveWorkspaceDialog
          isOpen={isLeaveOpen}
          closeDialog={closeLeave}
          workspaceId={item.workspace._id}
          workspaceName={item.workspace.name}
        />
      )}
    </>
  );
};

export default SharedHouseholdCard;
