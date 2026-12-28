import { Skeleton } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { Dayjs } from 'dayjs';

import {
  BAR_GAP_PERCENT,
  BAR_RADIUS,
  CHART_ROW_HEIGHT,
  MAX_BAR_THICKNESS,
  MAX_ITEMS,
  NAME_AXIS_WIDTH,
  NAME_DOT_OFFSET,
  NAME_DOT_RADIUS,
  NAME_TEXT_OFFSET,
  VALUE_GAP,
  VALUE_MARGIN,
} from '@/pages/Overview/TopSpendingCategories/chartGeometry';
import TopCategoriesCard from '@/pages/Overview/TopSpendingCategories/TopCategoriesCard';
import { buildCategoryTrendsUrl } from '@/utils/navigation/categoryTrendsUrl';

const BAR_WIDTHS = ['100%', '55%', '40%', '28%', '18%'];
const DOT_SIZE = NAME_DOT_RADIUS * 2;
const NAME_WIDTH = 44;
const VALUE_WIDTH = 40;

// The chart is drawn left to right in both languages, and so are its placeholders. Only logical sides
// (inline start and end) follow that, because the Hebrew style plugin mirrors left and right.
const TopCategoriesChartSkeleton = ({ month }: { month: Dayjs }) => (
  <TopCategoriesCard viewAllUrl={buildCategoryTrendsUrl(month)} rowCount={MAX_ITEMS}>
    <Column height="100%" sx={{ flex: 1, minWidth: 0 }}>
      {Array.from({ length: MAX_ITEMS }, (_, index) => (
        <Row
          key={index}
          alignItems="center"
          dir="ltr"
          sx={{ flex: 1, minHeight: CHART_ROW_HEIGHT }}
        >
          <Row
            alignItems="center"
            justifyContent="flex-end"
            sx={{ width: NAME_AXIS_WIDTH, flexShrink: 0 }}
          >
            <Skeleton width={NAME_WIDTH} />
            <Skeleton
              variant="circular"
              width={DOT_SIZE}
              height={DOT_SIZE}
              sx={{
                marginInlineStart: `${NAME_TEXT_OFFSET - NAME_DOT_OFFSET - NAME_DOT_RADIUS}px`,
                marginInlineEnd: `${NAME_DOT_OFFSET - NAME_DOT_RADIUS}px`,
              }}
            />
          </Row>
          <Row
            alignItems="center"
            sx={{
              flex: 1,
              minWidth: 0,
              alignSelf: 'stretch',
              marginInlineEnd: `${VALUE_MARGIN}px`,
            }}
          >
            <Skeleton
              variant="rectangular"
              sx={{
                width: BAR_WIDTHS[index % BAR_WIDTHS.length],
                flexShrink: 0,
                height: `${100 - 2 * BAR_GAP_PERCENT}%`,
                maxHeight: MAX_BAR_THICKNESS,
                borderStartEndRadius: BAR_RADIUS,
                borderEndEndRadius: BAR_RADIUS,
              }}
            />
            <Skeleton
              width={VALUE_WIDTH}
              sx={{ marginInlineStart: `${VALUE_GAP}px`, flexShrink: 0 }}
            />
          </Row>
        </Row>
      ))}
    </Column>
  </TopCategoriesCard>
);

export default TopCategoriesChartSkeleton;
