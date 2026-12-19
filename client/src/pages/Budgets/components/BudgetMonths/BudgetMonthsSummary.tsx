import { BudgetFormValues } from '@lyra/shared';
import { Typography } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import { getExistingBudgetDotStyle } from '@/pages/Budgets/components/BudgetMonths/styles';

interface BudgetMonthsSummaryProps {
  selectedMonths: number[];
  existingMonths: Set<number>;
  isCountShown: boolean;
}

const BudgetMonthsSummary = ({
  selectedMonths,
  existingMonths,
  isCountShown,
}: BudgetMonthsSummaryProps) => {
  const { t } = useTranslation('budgets');
  const { control } = useFormContext<BudgetFormValues>();
  const limit = Number(useWatch({ control, name: 'limit' }));
  const replacedCount = selectedMonths.filter(month => existingMonths.has(month)).length;
  const isAmountShown = Number.isFinite(limit) && limit > 0;

  return (
    <Column spacing={0.5}>
      {replacedCount > 0 && (
        <Row alignItems="center" spacing={1}>
          <Row
            aria-hidden
            sx={{ ...getExistingBudgetDotStyle(), position: 'static', flexShrink: 0 }}
          >
            {null}
          </Row>
          <Typography variant="caption" color="warning.dark">
            {t('months.replaceWarning', { number: replacedCount })}
          </Typography>
        </Row>
      )}
      {isCountShown && selectedMonths.length > 0 && (
        <Row alignItems="center" flexWrap="wrap" sx={{ columnGap: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {t('months.selectedCount', { number: selectedMonths.length })}
          </Typography>
          {isAmountShown && (
            <>
              <Typography variant="caption" color="text.secondary">
                ·
              </Typography>
              <CurrencyText variant="caption" color="text.secondary" value={limit} />
              <Typography variant="caption" color="text.secondary">
                {t('months.perMonth')}
              </Typography>
            </>
          )}
        </Row>
      )}
    </Column>
  );
};

export default BudgetMonthsSummary;
