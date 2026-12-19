import { Row } from '@oreydelman/myui/layout';
import { useEffect, useRef } from 'react';

import { useDragScroll } from '@/hooks/common/useDragScroll';
import TrendCategoryPill from '@/pages/CategoryTrends/TrendCategoryPill';
import { TrendPill } from '@/pages/CategoryTrends/useCategoryTrendsPage';

interface CategoryPillsProps {
  pills: TrendPill[];
  selectedId: string | undefined;
  onSelect: (categoryId: string) => void;
  ariaLabel: string;
}

const CategoryPills = ({ pills, selectedId, onSelect, ariaLabel }: CategoryPillsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useDragScroll(containerRef);

  useEffect(() => {
    const selectedPill = containerRef.current?.querySelector('[aria-pressed="true"]');

    selectedPill?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [selectedId, pills.length]);

  return (
    <Row
      ref={containerRef}
      role="group"
      aria-label={ariaLabel}
      spacing={1}
      sx={{
        overflowX: 'auto',
        cursor: 'grab',
        pb: 0.5,
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {pills.map(pill => (
        <TrendCategoryPill
          key={pill.id}
          pill={pill}
          isSelected={pill.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </Row>
  );
};

export default CategoryPills;
