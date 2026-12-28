import { Button, Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import CategoryPill from '@/components/features/categories/CategoryPill';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useCategoryPath } from '@/hooks/entities/useCategoryPath';
import { getTargetsCardStyle } from '@/pages/Categories/MoveExpenses/styles';
import { CategoryDto } from '@/types/Category';

interface MoveTargetsProps {
  targets: CategoryDto[];
  selectedCount: number;
  isMoving: boolean;
  isAllSelected: boolean;
  onToggleAll: () => void;
  onMove: (target: CategoryDto) => void;
}

const MoveTargets = ({
  targets,
  selectedCount,
  isMoving,
  isAllSelected,
  onToggleAll,
  onMove,
}: MoveTargetsProps) => {
  const { t } = useTranslation('categories');
  const getCategoryName = useCategoryName();
  const getCategoryPath = useCategoryPath();

  // The subs of one umbrella need no umbrella name: the page is already about it.
  const isOneUmbrella = targets.every(({ parentId }) => parentId && parentId === targets[0].parentId);
  const isDisabled = selectedCount === 0 || isMoving;

  return (
    <Column spacing={1.5} sx={getTargetsCardStyle()}>
      <Row alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography component="h2" fontWeight={600}>
          {selectedCount === 0
            ? t('moveExpenses.choose')
            : t('moveExpenses.to', { count: selectedCount })}
        </Typography>
        <Button variant="text" size="small" onClick={onToggleAll} sx={{ flexShrink: 0 }}>
          {t(isAllSelected ? 'moveExpenses.clear' : 'moveExpenses.selectAll')}
        </Button>
      </Row>
      <Row
        inert={isDisabled}
        sx={{
          flexWrap: 'wrap',
          gap: 1,
          maxHeight: 160,
          overflowY: 'auto',
          opacity: isDisabled ? 0.45 : 1,
          transition: 'opacity 200ms ease',
        }}
      >
        {targets.map(target => (
          <CategoryPill
            key={target._id}
            name={isOneUmbrella ? getCategoryName(target) : getCategoryPath(target)}
            color={target.color}
            icon={target.icon}
            size="small"
            onClick={() => onMove(target)}
          />
        ))}
      </Row>
    </Column>
  );
};

export default MoveTargets;
