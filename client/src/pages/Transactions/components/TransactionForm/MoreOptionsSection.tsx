import { TransactionFormValues } from '@lyra/shared';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column } from '@oreydelman/myui/layout';
import { ExpandableSection } from '@oreydelman/myui/ui';
import { useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import FixedExpenseKindFields from '@/components/features/fixedExpenses/FixedExpenseKindFields';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import AttachmentsSection from '@/pages/Transactions/components/Attachments/AttachmentsSection';
import PreviousMonthField from '@/pages/Transactions/components/TransactionForm/PreviousMonthField';
import { isFixedRecurrence } from '@/pages/Transactions/components/TransactionForm/recurrence';

interface MoreOptionsSectionProps {
  attachments?: AttachmentsController;
  attachmentsTransactionId?: string;
  filesBelongTo?: 'thisPayment';
  entryNumber: number;
}

const MoreOptionsSection = ({
  attachments,
  attachmentsTransactionId,
  filesBelongTo,
  entryNumber,
}: MoreOptionsSectionProps) => {
  const { t } = useTranslation('transactions');
  const {
    control,
    getValues,
    formState: { errors },
  } = useFormContext<TransactionFormValues>();
  const [type, recurrence] = useWatch({ control, name: ['type', 'recurrence'] });
  const isIncome = type === 'Income';

  const [isExpanded, setIsExpanded] = useState(() => {
    const { note, belongToPreviousMonth } = getValues();

    return !!note || !!attachments?.items.length || (!!belongToPreviousMonth && !isIncome);
  });

  const asksKind = type === 'Expense' && isFixedRecurrence(recurrence);
  const hasHiddenError = !!errors.note || !!errors.cancelUrl;

  useEffect(() => {
    if (entryNumber > 0) {
      setIsExpanded(false);
    }
  }, [entryNumber]);

  useEffect(() => {
    if (hasHiddenError) {
      setIsExpanded(true);
    }
  }, [hasHiddenError]);

  const contents = [
    asksKind && t('moreOptions.kind'),
    t('fields.note'),
    attachments && t('moreOptions.file'),
  ].filter(Boolean);

  return (
    <Column>
      <ExpandableSection
        title={`${t('moreOptions.title')}: ${contents.join(', ')}`}
        isExpanded={isExpanded}
        onToggle={() => setIsExpanded(!isExpanded)}
      >
        <Column spacing={1.5} sx={{ pt: 0.5 }}>
          {asksKind && <FixedExpenseKindFields isNewExpense />}
          <TextInput
            name="note"
            hiddenLabel
            placeholder={t('fields.notePlaceholder')}
            maxLength={200}
            slotProps={{ htmlInput: { 'aria-label': t('fields.note') } }}
          />
          {attachments && (
            <AttachmentsSection
              controller={attachments}
              transactionId={attachmentsTransactionId}
              belongsTo={recurrence === 'None' ? filesBelongTo : 'firstPayment'}
            />
          )}
          {!isIncome && <PreviousMonthField />}
        </Column>
      </ExpandableSection>
    </Column>
  );
};

export default MoreOptionsSection;
