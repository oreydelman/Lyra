import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';

import { getUserGroupsGridStyle } from './styles';
import UserGroupButton from './UserGroupButton';
import { USER_GROUP_KEYS } from './userGroups';

const UserGroupsSkeleton = () => (
  <Column spacing={1.25}>
    <Skeleton variant="rounded" height={12} sx={{ borderRadius: '4px' }} />
    <Row sx={getUserGroupsGridStyle()}>
      {USER_GROUP_KEYS.map(group => (
        <UserGroupButton key={group} group={group} count={<Skeleton width={20} />} />
      ))}
    </Row>
  </Column>
);

export default UserGroupsSkeleton;
