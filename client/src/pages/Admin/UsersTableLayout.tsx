import {
  TableCell,
  TableContainer,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material';
import { Column, getScrollbarStyle, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import TableLayout from '@/components/shared/ui/TableLayout';

export type SortKey = 'createdAt' | 'lastActiveAt' | 'totalTransactions';
export type SortDirection = 'asc' | 'desc';

interface UsersTableRow {
  id: string;
  avatar: ReactNode;
  name: ReactNode;
  email: ReactNode;
  registered: ReactNode;
  transactions: ReactNode;
  lastActive: ReactNode;
  onClick?: () => void;
}

interface UsersTableLayoutProps {
  count: ReactNode;
  filterToggle: ReactNode;
  search?: string;
  onSearch?: (search: string) => void;
  sort: { key: SortKey; direction: SortDirection };
  onSort?: (key: SortKey) => void;
  rows: UsersTableRow[];
}

const UsersTableLayout = ({
  count,
  filterToggle,
  search = '',
  onSearch,
  sort,
  onSort,
  rows,
}: UsersTableLayoutProps) => {
  const { t } = useTranslation('admin');

  const getSortableHeader = (key: SortKey, label: string) => {
    const isActive = sort.key === key;

    return {
      sortDirection: isActive && sort.direction,
      label: (
        <TableSortLabel
          active={isActive}
          direction={isActive ? sort.direction : 'desc'}
          disabled={!onSort}
          onClick={() => onSort?.(key)}
        >
          {label}
        </TableSortLabel>
      ),
    };
  };

  return (
    <Column spacing={2}>
      <Row alignItems="center" justifyContent="space-between" sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Typography variant="body2" component="div" color="text.secondary">
          {count}
        </Typography>
        {filterToggle}
        <TextField
          size="small"
          placeholder={t('allUsers.searchPlaceholder')}
          value={search}
          onChange={e => onSearch?.(e.target.value)}
          disabled={!onSearch}
          sx={{ minWidth: 220 }}
        />
      </Row>

      <TableContainer sx={[{ maxHeight: 560 }, getScrollbarStyle]}>
        <TableLayout
          size="small"
          stickyHeader
          columns={[
            { key: 'user', label: t('allUsers.user') },
            {
              key: 'email',
              label: t('allUsers.email'),
              textProps: { sx: { fontSize: 12, color: 'text.secondary' } },
            },
            {
              ...getSortableHeader('createdAt', t('allUsers.registered')),
              key: 'registered',
              textProps: { sx: { fontSize: 12 } },
            },
            {
              ...getSortableHeader('totalTransactions', t('allUsers.transactions')),
              key: 'transactions',
              align: 'center',
              textProps: { sx: { fontSize: 13, fontWeight: 600 } },
            },
            {
              ...getSortableHeader('lastActiveAt', t('allUsers.lastActive')),
              key: 'lastActive',
              textProps: { sx: { fontSize: 12, color: 'text.secondary' } },
            },
          ]}
          rows={rows.map(({ id, onClick, avatar, name, ...texts }) => ({
            id,
            onClick,
            cells: {
              user: (
                <Row alignItems="center" spacing={1.5}>
                  {avatar}
                  <Typography component="div" sx={{ fontSize: 13, fontWeight: 600 }}>
                    {name}
                  </Typography>
                </Row>
              ),
              ...texts,
            },
          }))}
          emptyRow={
            <TableRow>
              <TableCell colSpan={5}>
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 3 }}>
                  {t('allUsers.empty')}
                </Typography>
              </TableCell>
            </TableRow>
          }
        />
      </TableContainer>
    </Column>
  );
};

export default UsersTableLayout;
