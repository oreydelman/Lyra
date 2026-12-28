import { useEffect, useRef } from 'react';

import { useDragScroll } from '@/hooks/common/useDragScroll';
import PillsRow from '@/pages/CategoryTrends/PillsRow';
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
    <PillsRow ref={containerRef} ariaLabel={ariaLabel}>
      {pills.map(pill => (
        <TrendCategoryPill
          key={pill.id}
          pill={pill}
          isSelected={pill.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </PillsRow>
  );
};

export default CategoryPills;
