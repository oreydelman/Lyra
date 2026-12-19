import { Button, DialogActions, DialogContent } from '@mui/material';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { Column } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { useIsSmallScreen } from '@/hooks/common/useIsSmallScreen';
import { useMonthLabels } from '@/hooks/common/useMonthsLabels';
import { MonthlyReportSummary } from '@/hooks/monthlyReport/useMonthlyReportPopup';

import MonthlyReportCategories from './MonthlyReportCategories';
import MonthlyReportOverview from './MonthlyReportOverview';
import MonthlyReportSheetHeader from './MonthlyReportSheetHeader';

interface MonthlyReportDialogProps extends BaseDialogProps {
  month: string;
  summary: MonthlyReportSummary;
}

const MonthlyReportDialog = ({ isOpen, closeDialog, month, summary }: MonthlyReportDialogProps) => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const monthLabels = useMonthLabels();
  const isSmallScreen = useIsSmallScreen();

  const [yearStr, monthStr] = month.split('-');
  const monthLabel = `${monthLabels[parseInt(monthStr, 10) - 1]} ${yearStr}`;
  const title = t('monthlyReport.title', { month: monthLabel });

  const viewTransactions = () => {
    navigate(`${ROUTES.TRANSACTIONS_URL}?month=${month}`);
    closeDialog();
  };

  return (
    <AppDialog maxWidth="sm" isOpen={isOpen} closeDialog={closeDialog} title={title}>
      <DialogContent sx={{ pt: 1, px: { xs: 0, md: 3 }, overflowY: { xs: 'visible', md: 'auto' } }}>
        {isSmallScreen && <MonthlyReportSheetHeader title={title} closeSheet={closeDialog} />}
        <Column spacing={{ xs: 2, md: 3 }}>
          <MonthlyReportOverview summary={summary} />
          {summary.topCategories.length > 0 && <MonthlyReportCategories summary={summary} />}
        </Column>
      </DialogContent>

      <DialogActions sx={{ px: { xs: 0, md: 3 } }}>
        <Button onClick={viewTransactions} variant="contained" size="large" sx={{ flex: 1 }}>
          {t('monthlyReport.viewTransactions', { month: monthLabel })}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

export default MonthlyReportDialog;
