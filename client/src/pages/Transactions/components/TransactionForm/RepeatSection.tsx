import { DEFAULT_INSTALLMENTS, TransactionFormValues } from '@lyra/shared';
import NotesIcon from '@mui/icons-material/Notes';
import RepeatIcon from '@mui/icons-material/Repeat';
import { Collapse } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import FixedDetails from '@/pages/Transactions/components/TransactionForm/FixedDetails';
import InstallmentDetails from '@/pages/Transactions/components/TransactionForm/InstallmentDetails';
import { isFixedRecurrence } from '@/pages/Transactions/components/TransactionForm/recurrence';
import RepeatButton from '@/pages/Transactions/components/TransactionForm/RepeatButton';
import { getRepeatBoxStyle } from '@/pages/Transactions/components/TransactionForm/styles';

const scrollIntoViewIfHidden = (box: HTMLElement) => {
  const isMotionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  box.scrollIntoView({ block: 'nearest', behavior: isMotionReduced ? 'auto' : 'smooth' });
};

const RepeatSection = () => {
  const { t } = useTranslation('transactions');
  const { control, getValues, setValue, clearErrors } = useFormContext<TransactionFormValues>();
  const [type, recurrence] = useWatch({ control, name: ['type', 'recurrence'] });

  const canPayInInstallments = type === 'Expense';
  const isInstallments = recurrence === 'Installments';
  const isFixed = isFixedRecurrence(recurrence);

  const chooseRecurrence = (next: TransactionFormValues['recurrence']) => {
    clearErrors(['installmentCount', 'endDate']);
    setValue('recurrence', next, { shouldDirty: true });
  };

  const toggleInstallments = () => {
    if (!getValues('installmentCount')) {
      setValue('installmentCount', DEFAULT_INSTALLMENTS);
    }

    chooseRecurrence(isInstallments ? 'None' : 'Installments');
  };

  const toggleFixed = () => chooseRecurrence(isFixed ? 'None' : 'Monthly');

  useEffect(() => {
    if (!canPayInInstallments && isInstallments) {
      chooseRecurrence('None');
    }
  }, [canPayInInstallments, isInstallments]);

  return (
    <Column>
      <Row spacing={1.25}>
        {canPayInInstallments && (
          <RepeatButton
            label={t('installments.button')}
            icon={NotesIcon}
            isSelected={isInstallments}
            onClick={toggleInstallments}
          />
        )}
        <RepeatButton
          label={t('fixed.button')}
          icon={RepeatIcon}
          isSelected={isFixed}
          onClick={toggleFixed}
        />
      </Row>
      <Collapse in={isInstallments} onEntered={scrollIntoViewIfHidden}>
        <Column sx={getRepeatBoxStyle()}>
          <InstallmentDetails />
        </Column>
      </Collapse>
      <Collapse in={isFixed} onEntered={scrollIntoViewIfHidden}>
        <Column sx={getRepeatBoxStyle()}>
          <FixedDetails />
        </Column>
      </Collapse>
    </Column>
  );
};

export default RepeatSection;
