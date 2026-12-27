import { TableSortLabel } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TableLayout, { TableLayoutRow } from '@/components/shared/ui/TableLayout';

import { USER_SORT_KEYS, USER_SORT_LABEL_KEYS, UserSort, UserSortKey } from './sortUsers';
import { getUsersTableStyle } from './styles';

export type UsersTableLayoutRow = TableLayoutRow<'user' | UserSortKey>;

interface UsersTableLayoutProps {
  sort: UserSort;
  onSortChange?: (key: UserSortKey) => void;
  rows: UsersTableLayoutRow[];
}

const UsersTableLayout = ({ sort, onSortChange, rows }: UsersTableLayoutProps) => {
  const { t } = useTranslation('admin');

  const buildSortableColumn = (key: UserSortKey) => {
    const isActive = sort.key === key;

    return {
      key,
      sortDirection: isActive && sort.direction,
      textProps: {
        sx: {
          fontSize: 13,
          fontWeight: key === 'totalTransactions' ? 600 : 400,
          color: key === 'totalTransactions' ? 'text.primary' : 'text.secondary',
        },
      },
      label: (
        <TableSortLabel
          active={isActive}
          direction={isActive ? sort.direction : 'desc'}
          disabled={!onSortChange}
          onClick={() => onSortChange?.(key)}
        >
          {t(USER_SORT_LABEL_KEYS[key])}
        </TableSortLabel>
      ),
    };
  };

  return (
    <TableLayout
      size="small"
      sx={getUsersTableStyle()}
      columns={[
        { key: 'user', label: t('allUsers.user') },
        ...USER_SORT_KEYS.map(buildSortableColumn),
      ]}
      rows={rows}
    />
  );
};

export default UsersTableLayout;
