import { Divider, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import UserTotal from './UserTotal';

interface UserTotalsProps {
  total: ReactNode;
  today: ReactNode;
  thisWeek: ReactNode;
  thisMonth: ReactNode;
}

const UserTotals = ({ total, today, thisWeek, thisMonth }: UserTotalsProps) => {
  const { t } = useTranslation('admin');

  return (
    <Row
      alignItems="flex-end"
      justifyContent="space-between"
      sx={{ flexShrink: 0, flexWrap: 'wrap', columnGap: 3, rowGap: 2 }}
    >
      <Column spacing={1}>
        <Typography component="div" sx={{ fontSize: '4.25rem', fontWeight: 800, lineHeight: 0.85 }}>
          {total}
        </Typography>
        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>{t('users.total')}</Typography>
      </Column>
      <Row divider={<Divider orientation="vertical" flexItem />}>
        <UserTotal value={today} label={t('users.today')} />
        <UserTotal value={thisWeek} label={t('users.thisWeek')} />
        <UserTotal value={thisMonth} label={t('users.thisMonth')} />
      </Row>
    </Row>
  );
};

export default UserTotals;
