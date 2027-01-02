import { useTranslation } from 'react-i18next';

import QuestionToast from '@/components/shared/feedback/RingToast/QuestionToast';

interface BulkAssignPromptProps {
  merchantName: string;
  count: number;
  onConfirm: () => void;
  onDismiss: () => void;
}

const BulkAssignPrompt = ({ merchantName, count, onConfirm, onDismiss }: BulkAssignPromptProps) => {
  const { t } = useTranslation('transactions');

  return (
    <QuestionToast
      count={count}
      title={t('importWizard.categorize.moreOfName', { name: merchantName, count })}
      question={t('importWizard.categorize.bulkAssign.question', { count })}
      confirmLabel={t('importWizard.categorize.bulkAssign.confirm', { count })}
      dismissLabel={t('importWizard.categorize.bulkAssign.dismiss')}
      onConfirm={onConfirm}
      onDismiss={onDismiss}
    />
  );
};

export default BulkAssignPrompt;
