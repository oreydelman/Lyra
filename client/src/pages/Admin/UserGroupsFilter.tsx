import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { getUserGroupSegmentStyle, getUserGroupsGridStyle } from './styles';
import UserGroupButton from './UserGroupButton';
import { UserGroup, UserGroupKey } from './userGroups';

interface UserGroupsFilterProps {
  groups: UserGroup[];
  selectedGroup: UserGroupKey | null;
  listedCount: number;
  onToggleGroup: (group: UserGroupKey) => void;
}

const UserGroupsFilter = ({
  groups,
  selectedGroup,
  listedCount,
  onToggleGroup,
}: UserGroupsFilterProps) => {
  const { t } = useTranslation('admin');
  const selectedCount = groups.find(group => group.key === selectedGroup)?.count ?? 0;

  return (
    <Column spacing={1.25}>
      <Row aria-hidden spacing="3px">
        {groups
          .filter(group => group.count > 0)
          .map(group => (
            <Row
              key={group.key}
              sx={getUserGroupSegmentStyle(
                group,
                selectedGroup !== null && selectedGroup !== group.key
              )}
            >
              {null}
            </Row>
          ))}
      </Row>

      <Row role="group" aria-label={t('allUsers.groupsLabel')} sx={getUserGroupsGridStyle()}>
        {groups.map(group => (
          <UserGroupButton
            key={group.key}
            group={group.key}
            count={group.count}
            isSelected={selectedGroup === group.key}
            onToggle={() => onToggleGroup(group.key)}
          />
        ))}
      </Row>

      {selectedGroup && listedCount < selectedCount && (
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
          {t('allUsers.hiddenByConsent', { shown: listedCount, total: selectedCount })}
        </Typography>
      )}
    </Column>
  );
};

export default UserGroupsFilter;
