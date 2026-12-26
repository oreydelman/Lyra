import { Divider } from '@mui/material';
import { Column, ColumnProps } from '@oreydelman/myui/layout';
import { ReactNode } from 'react';

import { TOUR_TARGETS } from '@/components/features/tour/tourTargets';
import { getOverviewCardStyle, getOverviewSidePanelStyle } from '@/pages/Investments/styles';

interface PortfolioOverviewLayoutProps extends Pick<ColumnProps, 'inert'> {
  summary: ReactNode;
  allocation: ReactNode;
  chart: ReactNode;
}

const PortfolioOverviewLayout = ({
  summary,
  allocation,
  chart,
  inert,
}: PortfolioOverviewLayoutProps) => (
  <Column inert={inert} sx={getOverviewCardStyle()} data-tour={TOUR_TARGETS.investmentsOverview}>
    <Column spacing={2.5} sx={getOverviewSidePanelStyle()}>
      {summary}
      <Divider />
      {allocation}
    </Column>
    <Column sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 3 } }}>{chart}</Column>
  </Column>
);

export default PortfolioOverviewLayout;
