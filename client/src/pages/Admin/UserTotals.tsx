import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { getUserTotalsRowStyle, getUserTotalsStyle } from './styles';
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
    <Column sx={getUserTotalsStyle()}>
      <Row alignItems="baseline" sx={{ gap: 2 }}>
        <Typography component="div" sx={{ fontSize: 72, fontWeight: 800, lineHeight: 0.75 }}>
          {total}
        </Typography>
        <Typography sx={{ fontSize: 20, color: 'text.secondary' }}>{t('users.total')}</Typography>
      </Row>
      <Row sx={getUserTotalsRowStyle()}>
        <UserTotal value={today} label={t('users.today')} />
        <UserTotal value={thisWeek} label={t('users.thisWeek')} />
        <UserTotal value={thisMonth} label={t('users.thisMonth')} />
      </Row>
    </Column>
  );
};

export default UserTotals;
