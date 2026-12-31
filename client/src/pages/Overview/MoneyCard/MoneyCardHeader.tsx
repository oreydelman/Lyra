import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { TITLE_LINE_HEIGHT } from '@/pages/Overview/MoneyCard/styles';

interface MoneyCardHeaderProps {
  title: ReactNode;
  detail?: ReactNode;
  viewSwitch?: ReactNode;
  minHeight?: number;
}

const MoneyCardHeader = ({
  title,
  detail,
  viewSwitch,
  minHeight = TITLE_LINE_HEIGHT,
}: MoneyCardHeaderProps) => (
  <Row justifyContent="space-between" alignItems="center" spacing={1} minHeight={minHeight}>
    <Column minWidth={0}>
      <Typography variant="subtitle1" fontWeight={600} lineHeight={`${TITLE_LINE_HEIGHT}px`}>
        {title}
      </Typography>
      {detail}
    </Column>
    {viewSwitch}
  </Row>
);

export default MoneyCardHeader;
