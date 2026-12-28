import { Alert, Chip, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import SharedHouseholdCardLayout from '@/components/features/users/SettingsModal/SharedHouseholdCardLayout';
import {
  HOUSEHOLD_ICON_SIZE,
  MEMBER_ROW,
  MEMBERS_SECTION,
} from '@/components/features/users/SettingsModal/styles';
import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SectionLayout from '@/components/shared/ui/SectionLayout';

const MEMBER_ROLES = ['roleOwner', 'roleMember'] as const;

// A full household: two members, so the invite form is replaced by a short note.
const SharedHouseholdSkeleton = () => {
  const { t } = useTranslation('user');

  return (
    <SharedHouseholdCardLayout
      canLeave
      icon={
        <Skeleton
          variant="rounded"
          width={HOUSEHOLD_ICON_SIZE}
          height={HOUSEHOLD_ICON_SIZE}
          sx={{ borderRadius: '12px', flexShrink: 0 }}
        />
      }
      name={<Skeleton width={112} />}
      members={
        <SectionLayout {...MEMBERS_SECTION} title={t('sharedHousehold.list.membersTitle')}>
          <Column spacing={0.75}>
            {MEMBER_ROLES.map(role => (
              <ListRowSkeleton
                key={role}
                {...MEMBER_ROW}
                subtitleWidth={144}
                endAction={
                  <Skeleton variant="rounded" sx={{ borderRadius: '12px', flexShrink: 0 }}>
                    <Chip size="small" label={t(`sharedHousehold.list.${role}`)} />
                  </Skeleton>
                }
              />
            ))}
          </Column>
        </SectionLayout>
      }
      invitations={
        <Skeleton variant="rounded" width="100%" sx={{ maxWidth: 'none', borderRadius: 2 }}>
          <Alert severity="info">{t('sharedHousehold.invite.fullMessage')}</Alert>
        </Skeleton>
      }
    />
  );
};

export default SharedHouseholdSkeleton;
