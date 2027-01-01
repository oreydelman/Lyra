import { zodResolver } from '@hookform/resolvers/zod';
import { BudgetFormSchema, BudgetFormValues, BudgetMonthsMode } from '@lyra/shared';
import { Column, Row } from '@oreydelman/myui/layout';
import { FilterChips } from '@oreydelman/myui/ui';
import { FormProvider, useForm, useFormState, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import BudgetMonthGrid from '@/pages/Budgets/components/BudgetMonths/BudgetMonthGrid';
import BudgetMonthsSummary from '@/pages/Budgets/components/BudgetMonths/BudgetMonthsSummary';
import { useBudgetsList } from '@/pages/Budgets/components/BudgetsList/BudgetsListContext';
import LimitField from '@/pages/Budgets/components/BudgetsList/LimitField';
import SaveCancelButtons from '@/pages/Budgets/components/BudgetsList/SaveCancelButtons';
import {
  BudgetRowLevel,
  getSetBudgetFormStyle,
} from '@/pages/Budgets/components/BudgetsList/styles';
import { useExistingBudgetMonths } from '@/pages/Budgets/components/useExistingBudgetMonths';
import { useSaveNewBudget } from '@/pages/Budgets/components/useSaveNewBudget';
import { useSelectedBudgetMonths } from '@/pages/Budgets/components/useSelectedBudgetMonths';
import { getMonthName } from '@/utils/monthNames';

interface SetBudgetFormProps {
  categoryId: string;
  level: BudgetRowLevel;
  closeForm: () => void;
}

const SetBudgetForm = ({ categoryId, level, closeForm }: SetBudgetFormProps) => {
  const { t, i18n } = useTranslation('budgets');
  const { year, month } = useBudgetsList();
  const currentMonth = month + 1;
  const methods = useForm<BudgetFormValues>({
    resolver: zodResolver(BudgetFormSchema),
    defaultValues: { category: categoryId, monthsMode: 'currentMonth', customMonths: [] },
  });
  const { control } = methods;
  const { isSubmitting } = useFormState({ control });
  const monthsMode = useWatch({ control, name: 'monthsMode' }) ?? 'currentMonth';
  const selectedMonths = useSelectedBudgetMonths(control, currentMonth);
  const existingMonths = useExistingBudgetMonths(year, categoryId);
  const saveNewBudget = useSaveNewBudget({ year, months: selectedMonths, onSaved: closeForm });

  const selectMonthsMode = (mode: BudgetMonthsMode) => {
    methods.setValue('monthsMode', mode);
    methods.setValue('customMonths', mode === 'custom' ? [currentMonth] : []);
  };

  const monthsOptions = [
    {
      value: 'currentMonth' as const,
      label: t('months.currentOnly', { month: getMonthName(month, i18n.language) }),
    },
    { value: 'restOfYear' as const, label: t('months.restOfYearShort') },
    { value: 'custom' as const, label: t('months.custom') },
  ];

  return (
    <FormProvider {...methods}>
      <form noValidate onSubmit={methods.handleSubmit(saveNewBudget)}>
        <Column spacing={1} sx={getSetBudgetFormStyle(level)}>
          <Row alignItems="center" flexWrap="wrap" columnGap={2} rowGap={1}>
            <LimitField label={t('monthlyLimit')} cancel={closeForm} />
            <FilterChips<BudgetMonthsMode>
              options={monthsOptions}
              value={monthsMode}
              onChange={selectMonthsMode}
              ariaLabel={t('months.question')}
              sx={{ order: { xs: 1, md: 0 } }}
            />
            <SaveCancelButtons
              isSaveDisabled={isSubmitting || selectedMonths.length === 0}
              cancel={closeForm}
            />
          </Row>
          {monthsMode === 'custom' && (
            <BudgetMonthGrid selectedMonths={selectedMonths} existingMonths={existingMonths} />
          )}
          <BudgetMonthsSummary
            selectedMonths={selectedMonths}
            existingMonths={existingMonths}
            isCountShown={monthsMode !== 'currentMonth'}
          />
        </Column>
      </form>
    </FormProvider>
  );
};

export default SetBudgetForm;
