import { useTranslation } from 'react-i18next';

import QuestionToast from '@/components/shared/feedback/RingToast/QuestionToast';

interface BulkRenamePromptProps {
  oldName: string;
  newName: string;
  count: number;
  onConfirm: () => void;
  onDismiss: () => void;
}

const BulkRenamePrompt = ({
  oldName,
  newName,
  count,
  onConfirm,
  onDismiss,
}: BulkRenamePromptProps) => {
  const { t } = useTranslation('transactions');

  return (
    <QuestionToast
      count={count}
      title={t('importWizard.categorize.moreOfName', { name: oldName, count })}
      question={t('importWizard.categorize.bulkRename.question', { newName, count })}
      confirmLabel={t('importWizard.categorize.bulkRename.confirm', { count })}
      dismissLabel={t('importWizard.categorize.bulkRename.dismiss')}
      onConfirm={onConfirm}
      onDismiss={onDismiss}
    />
  );
};

export default BulkRenamePrompt;
