import { Checkbox, Skeleton } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';

import ListRowSkeleton from '@/components/shared/ui/ListRowSkeleton';
import SectionLayout from '@/components/shared/ui/SectionLayout';
import {
  EXPENSE_ROW,
  getExpenseListStyle,
  MONTH_SECTION,
} from '@/pages/Categories/MoveExpenses/styles';

const MoveExpensesSkeleton = ({ rowCount = 6 }: { rowCount?: number }) => (
  <SectionLayout {...MONTH_SECTION} title={<Skeleton width={88} />}>
    <Column sx={getExpenseListStyle()}>
      {Array.from({ length: rowCount }, (_, index) => (
        <ListRowSkeleton
          key={index}
          {...EXPENSE_ROW}
          icon={<Checkbox disabled />}
          titleWidth={112}
          subtitleWidth={40}
          valueWidth={56}
        />
      ))}
    </Column>
  </SectionLayout>
);

export default MoveExpensesSkeleton;
