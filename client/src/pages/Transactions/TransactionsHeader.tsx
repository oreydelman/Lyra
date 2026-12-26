import { useNavBarActions, usePageHeader } from '@oreydelman/myui/shell';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useNavBarMonth } from '@/hooks/common/useNavBarMonth';
import DataTransferMenu from '@/pages/Transactions/DataTransferMenu';
import ImportExportButtons from '@/pages/Transactions/ImportExportButtons';
import { useTransactionPageData } from '@/pages/Transactions/TransactionPageDataProvider';

const TransactionsHeader = () => {
  const { t } = useTranslation('transactions');
  const isSmallScreen = useIsSmallScreen();
  const { selectedMonth, setSelectedMonth } = useTransactionPageData();

  usePageHeader(t('pageTitle'));
  useNavBarMonth(selectedMonth, setSelectedMonth);

  const navBarActions = useMemo(
    () =>
      isSmallScreen ? (
        <DataTransferMenu selectedMonth={selectedMonth} />
      ) : (
        <ImportExportButtons selectedMonth={selectedMonth} variant="text" />
      ),
    [isSmallScreen, selectedMonth]
  );

  useNavBarActions(navBarActions);

  return null;
};

export default TransactionsHeader;
