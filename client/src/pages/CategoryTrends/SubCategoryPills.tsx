import { Collapse } from '@mui/material';
import { useRef } from 'react';

import CategoryPills from '@/pages/CategoryTrends/CategoryPills';
import { TrendPill } from '@/pages/CategoryTrends/useCategoryTrendsPage';

interface SubCategoryPillsProps {
  pills: TrendPill[];
  selectedId: string;
  onSelect: (id: string) => void;
  ariaLabel: string;
}

const SubCategoryPills = ({ pills, ...pillsProps }: SubCategoryPillsProps) => {
  const lastPills = useRef(pills);

  // The last row of pills stays while it closes, so there is something to fold away.
  if (pills.length > 0) {
    lastPills.current = pills;
  }

  return (
    <Collapse in={pills.length > 0} unmountOnExit sx={{ flexShrink: 0 }}>
      <CategoryPills pills={lastPills.current} {...pillsProps} />
    </Collapse>
  );
};

export default SubCategoryPills;
