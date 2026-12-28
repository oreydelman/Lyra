import { Card, CardContent, useTheme } from '@mui/material';
import { Column, Row, RowProps } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { getPanelContentStyle } from '@/pages/CategoryTrends/styles';

interface TrendPanelsLayoutProps extends Pick<RowProps, 'inert'> {
  summary: ReactNode;
  rangeSwitch: ReactNode;
  chartTitle: ReactNode;
  chart: ReactNode;
  transactions: ReactNode;
}

const TrendPanelsLayout = ({
  summary,
  rangeSwitch,
  chartTitle,
  chart,
  transactions,
  inert,
}: TrendPanelsLayoutProps) => {
  const theme = useTheme();

  // The chart sits on the physical left in both languages, so RTL reverses the DOM order.
  const panelsDirection = theme.direction === 'rtl' ? 'row-reverse' : 'row';

  return (
    <Row
      inert={inert}
      columnGap={{ md: 4 }}
      rowGap={3}
      sx={{ flex: 1, minHeight: 0, flexDirection: { xs: 'column', md: panelsDirection } }}
    >
      <Card sx={{ flex: { md: 3 }, minWidth: 0, minHeight: 0, display: 'flex' }}>
        <CardContent sx={getPanelContentStyle()}>
          <Column spacing={2} sx={{ flex: 1, minHeight: 0 }}>
            <Row
              alignItems="flex-start"
              justifyContent="space-between"
              columnGap={2}
              rowGap={1}
              flexWrap="wrap"
            >
              {summary}
              {rangeSwitch}
            </Row>
            {chartTitle}
            {chart}
          </Column>
        </CardContent>
      </Card>
      <Card sx={{ flex: { md: 2 }, minWidth: 0, minHeight: 0, display: 'flex' }}>
        <CardContent sx={getPanelContentStyle()}>{transactions}</CardContent>
      </Card>
    </Row>
  );
};

export default TrendPanelsLayout;
