import type { QuickChipDto } from '@lyra/shared';
import { TransactionFormValues } from '@lyra/shared';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import { Row } from '@oreydelman/myui/layout';
import { QuickPickChip } from '@oreydelman/myui/ui';
import { useCallback, useMemo } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCategories } from '@/hooks/entities/useCategories';

import QuickChipsSkeleton from './QuickChipsSkeleton';
import { getScrollRowStyle } from './styles';
import { useActiveChipTracker } from './useActiveChipTracker';
import { useEdgeFadeMask } from './useEdgeFadeMask';
import { useResolvedChips } from './useResolvedChips';

interface QuickChipsRowProps {
  activeChipId: string | null;
  setActiveChipId: (id: string | null) => void;
}

const QuickChipsRow = ({ activeChipId, setActiveChipId }: QuickChipsRowProps) => {
  const { t, i18n } = useTranslation('transactions');
  const { control } = useFormContext<TransactionFormValues>();
  const transactionType = useWatch({ control, name: 'type' });
  const isExpense = transactionType === 'Expense';
  const isRtl = i18n.language === 'he';

  const { chips, isLoading, isError, skeletonCount } = useResolvedChips(isExpense);
  const { ref, mask } = useEdgeFadeMask(chips.length + (isLoading ? 1 : 0));
  const { categories } = useCategories();

  const savingsCategoryIds = useMemo(
    () => new Set(categories.filter(c => c.type === 'Savings').map(c => c._id)),
    [categories]
  );

  const resolveLabel = useCallback(
    (chip: QuickChipDto) =>
      chip.isSeed ? t(`quickChips.seed.${chip.seedKey}`, { defaultValue: chip.name }) : chip.name,
    [t]
  );

  const { applyChip } = useActiveChipTracker({
    chips,
    activeChipId,
    setActiveChipId,
    resolveLabel,
  });

  if (!isExpense || isError) {
    return null;
  }

  if (!isLoading && chips.length === 0) {
    return null;
  }

  return (
    <Row ref={ref} spacing={1} sx={getScrollRowStyle({ ...mask, isRtl })}>
      {isLoading && <QuickChipsSkeleton count={skeletonCount} />}
      {!isLoading &&
        chips.map(chip => {
          const isSavings = savingsCategoryIds.has(chip.categoryId);

          return (
            <QuickPickChip
              key={chip.id}
              label={resolveLabel(chip)}
              trailing={`₪${chip.amount.toLocaleString()}`}
              isActive={activeChipId === chip.id}
              onClick={() => applyChip(chip.id)}
              startAdornment={
                isSavings ? (
                  <TrackChangesIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                ) : undefined
              }
            />
          );
        })}
    </Row>
  );
};

export default QuickChipsRow;
