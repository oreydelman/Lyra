import { CategoryBudgetMonth } from '@lyra/shared';
import { Button, CircularProgress } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBudgetFromNowText } from '@/hooks/entities/useBudgetFromNowText';
import ChoiceList from '@/pages/Categories/components/dialogs/ChoiceList';
import DialogStep from '@/pages/Categories/components/dialogs/DialogStep';

interface BudgetStepProps {
  title: string;
  budgets: CategoryBudgetMonth[];
  subNames: string[];
  isSaving: boolean;
  onConfirm: (subIndex: number) => void;
  onCancel: () => void;
}

const BudgetStep = ({
  title,
  budgets,
  subNames,
  isSaving,
  onConfirm,
  onCancel,
}: BudgetStepProps) => {
  const { t } = useTranslation('categories');
  const { t: tCommon } = useTranslation('common');
  const describeBudgets = useBudgetFromNowText();
  const [chosenIndex, setChosenIndex] = useState(0);

  return (
    <DialogStep
      title={title}
      description={`${describeBudgets(budgets)} ${t('budgetFromNow.pastStays')}`}
      actions={
        <>
          <Button variant="outlined" onClick={onCancel} disabled={isSaving}>
            {tCommon('buttons.cancel')}
          </Button>
          <Button
            variant="contained"
            disabled={isSaving}
            startIcon={isSaving && <CircularProgress size={16} color="inherit" />}
            onClick={() => onConfirm(chosenIndex)}
          >
            {t('subs.giveBudget', { name: subNames[chosenIndex] })}
          </Button>
        </>
      }
    >
      {subNames.length > 1 && (
        <ChoiceList
          ariaLabel={title}
          choices={subNames.map((name, index) => ({ value: String(index), label: name }))}
          value={String(chosenIndex)}
          onChange={value => setChosenIndex(Number(value))}
        />
      )}
    </DialogStep>
  );
};

export default BudgetStep;
