import { BudgetFormValues, BudgetMonthsMode } from '@lyra/shared';
import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { ChangeEvent } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BudgetMonthGrid from '@/pages/Budgets/components/BudgetMonths/BudgetMonthGrid';
import BudgetMonthsSummary from '@/pages/Budgets/components/BudgetMonths/BudgetMonthsSummary';
import { useExistingBudgetMonths } from '@/pages/Budgets/components/useExistingBudgetMonths';
import { useSelectedBudgetMonths } from '@/pages/Budgets/components/useSelectedBudgetMonths';
import { getMonthName } from '@/utils/monthNames';

const DECEMBER = 12;
const OPTION_MIN_HEIGHT = 44;

interface BudgetMonthsQuestionProps {
  year: number;
  currentMonth: number;
}

const BudgetMonthsQuestion = ({ year, currentMonth }: BudgetMonthsQuestionProps) => {
  const { t, i18n } = useTranslation('budgets');
  const { control, setValue } = useFormContext<BudgetFormValues>();
  const categoryId = useWatch({ control, name: 'category' });
  const monthsMode = useWatch({ control, name: 'monthsMode' }) ?? 'currentMonth';
  const selectedMonths = useSelectedBudgetMonths(control, currentMonth);
  const existingMonths = useExistingBudgetMonths(year, categoryId);

  const currentMonthName = getMonthName(currentMonth - 1, i18n.language);
  const restOfYearRange =
    currentMonth === DECEMBER
      ? currentMonthName
      : `${currentMonthName} – ${getMonthName(DECEMBER - 1, i18n.language)}`;

  const selectMonthsMode = (_: ChangeEvent<HTMLInputElement>, value: string) => {
    const mode = value as BudgetMonthsMode;

    setValue('monthsMode', mode);
    setValue('customMonths', mode === 'custom' ? [currentMonth] : []);
  };

  return (
    <Column spacing={1}>
      <FormControl>
        <FormLabel>{t('months.question')}</FormLabel>
        <RadioGroup value={monthsMode} onChange={selectMonthsMode}>
          <FormControlLabel
            value="currentMonth"
            control={<Radio />}
            label={t('months.currentOnly', { month: currentMonthName })}
            sx={{ minHeight: OPTION_MIN_HEIGHT }}
          />
          <FormControlLabel
            value="restOfYear"
            control={<Radio />}
            label={t('months.restOfYear', { range: restOfYearRange })}
            sx={{ minHeight: OPTION_MIN_HEIGHT }}
          />
          <FormControlLabel
            value="custom"
            control={<Radio />}
            label={t('months.custom')}
            sx={{ minHeight: OPTION_MIN_HEIGHT }}
          />
        </RadioGroup>
      </FormControl>
      {monthsMode === 'custom' && (
        <BudgetMonthGrid selectedMonths={selectedMonths} existingMonths={existingMonths} />
      )}
      <BudgetMonthsSummary
        selectedMonths={selectedMonths}
        existingMonths={existingMonths}
        isCountShown={monthsMode !== 'currentMonth'}
      />
    </Column>
  );
};

export default BudgetMonthsQuestion;
