import { useTranslation } from 'react-i18next';

import { extractApiErrorCode } from '@/pages/Goals/components/dialogs/goalDialogShared';
import { useSnackbar } from '@/providers/SnackbarProvider';

const MESSAGE_BY_CODE: Record<string, string> = {
  CATEGORY_NAME_TAKEN: 'messages.nameTaken',
  CATEGORY_NAME_RESERVED: 'messages.nameReserved',
};

export const useCategoryErrorAlert = () => {
  const { t } = useTranslation('categories');
  const { alertError } = useSnackbar();

  return (error: unknown, fallbackKey = 'messages.changeError') => {
    alertError(t(MESSAGE_BY_CODE[extractApiErrorCode(error)] ?? fallbackKey));
    console.error('Failed to change categories', error);
  };
};
