import type { QuickChipDto } from '@lyra/shared';
import { TransactionFormValues } from '@lyra/shared';
import { useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

interface TrackerArgs {
  chips: QuickChipDto[];
  resolveLabel: (chip: QuickChipDto) => string;
}

const FILLED = { shouldDirty: true, shouldValidate: true };

export const useActiveChipTracker = ({ chips, resolveLabel }: TrackerArgs) => {
  const { control, setValue } = useFormContext<TransactionFormValues>();
  const [amount, name, category, paymentMethod] = useWatch({
    control,
    name: ['amount', 'name', 'category', 'paymentMethod'],
  });
  const [activeChipId, setActiveChipId] = useState<string | null>(null);
  const [chipAmount, setChipAmount] = useState<number | null>(null);

  const activeChip = chips.find(chip => chip.id === activeChipId);
  const isAmountTyped = !!amount && amount !== chipAmount;

  useEffect(() => {
    if (!activeChip) {
      return;
    }

    const matches =
      (isAmountTyped || amount === activeChip.amount) &&
      name === resolveLabel(activeChip) &&
      category === activeChip.categoryId &&
      paymentMethod === activeChip.paymentMethodId;

    if (!matches) {
      setActiveChipId(null);
    }
  }, [activeChip, isAmountTyped, amount, name, category, paymentMethod, resolveLabel]);

  const applyChip = (chipId: string) => {
    const chip = chips.find(({ id }) => id === chipId);

    if (!chip) {
      return;
    }

    setActiveChipId(chip.id);

    if (!isAmountTyped) {
      setChipAmount(chip.amount);
      setValue('amount', chip.amount, FILLED);
    }

    setValue('name', resolveLabel(chip), FILLED);
    setValue('category', chip.categoryId, FILLED);
    setValue('paymentMethod', chip.paymentMethodId, FILLED);
  };

  return { activeChipId, isAmountTyped, applyChip };
};
