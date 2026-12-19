import CategoryIcon from '@mui/icons-material/Category';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { ElementType } from 'react';
import { useTranslation } from 'react-i18next';

import { categoryIconMap } from '@/constants/categoryIconMap';
import { useCategoryName } from '@/hooks/entities/useCategoryName';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';
import { useSnackbar } from '@/providers/SnackbarProvider';
import { ExpandedTransactionDto } from '@/types/Transaction';
import { getAccountDisplayName } from '@/utils/entities/account';
import { getPaymentMethodDisplayName } from '@/utils/entities/paymentMethod';
import { getTransactionAmountColor, isTransactionNeedsReview } from '@/utils/entities/transaction';

export const useTransactionRow = (transaction: ExpandedTransactionDto) => {
  const { t } = useTranslation('transactions');
  const { t: tAccounts } = useTranslation('accounts');
  const { t: tPaymentMethods } = useTranslation('paymentMethods');
  const getCategoryName = useCategoryName();
  const {
    setSelectedTransaction,
    setTransactionAction,
    pendingDelete: { pendingDelete, undoDelete },
  } = useTransactionPageData();
  const { alertError } = useSnackbar();
  const isTransfer = transaction.type === 'Transfer';
  const categoryIcon = transaction.category?.icon;

  const Icon: ElementType = isTransfer
    ? SwapHorizIcon
    : (categoryIcon && categoryIconMap[categoryIcon]) || CategoryIcon;

  const editTransaction = () => {
    setSelectedTransaction(transaction);
    setTransactionAction('edit');
  };

  const isPendingDelete = !!transaction.isPendingDelete;
  // A row whose delete was already sent stays grayed out until the list refreshes, but cannot be undone.
  const canUndoDelete = pendingDelete?.transactionId === (transaction.originalId ?? transaction._id);

  const clickRow = () => {
    if (!isPendingDelete) {
      editTransaction();
    } else if (canUndoDelete) {
      undoDelete();
    }
  };

  const deleteTransaction = () => {
    if (isPendingDelete) {
      return;
    }

    if (transaction.isVirtual) {
      alertError(t('messages.cannotDeleteVirtual'));
      return;
    }

    setSelectedTransaction(transaction);
    setTransactionAction('delete');
  };

  return {
    isTransfer,
    Icon,
    iconColor: isTransfer ? 'info.main' : transaction.category?.color,
    title: isTransfer ? t('types.transfer') : transaction.name,
    categoryName: isTransfer ? t('types.transfer') : getCategoryName(transaction.category),
    accountName: getAccountDisplayName(transaction.account, tAccounts),
    fromAccountName: getAccountDisplayName(transaction.fromAccount, tAccounts),
    toAccountName: getAccountDisplayName(transaction.toAccount, tAccounts),
    paymentMethodName: getPaymentMethodDisplayName(transaction.paymentMethod, tPaymentMethods),
    amountColor: isTransfer ? 'text.primary' : getTransactionAmountColor(transaction),
    needsReview: isTransactionNeedsReview(transaction),
    isPendingDelete,
    canUndoDelete,
    clickRow,
    undoDelete,
    editTransaction,
    deleteTransaction,
  };
};
