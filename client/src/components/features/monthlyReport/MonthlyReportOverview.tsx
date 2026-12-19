import { Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import { MonthlyReportSummary } from '@/hooks/monthlyReport/useMonthlyReportPopup';

import MonthlyReportNetCell from './MonthlyReportNetCell';
import MonthlyReportStatCell from './MonthlyReportStatCell';
import { getReportOverviewStyle } from './styles';

interface MonthlyReportOverviewProps {
  summary: MonthlyReportSummary;
}

const MonthlyReportOverview = ({ summary }: MonthlyReportOverviewProps) => {
  const { t } = useTranslation('common');
  const { monthlyIncome, monthlyExpenses, expenseCount } = summary;

  return (
    <Row sx={getReportOverviewStyle()}>
      <MonthlyReportNetCell summary={summary} />
      <MonthlyReportStatCell
        label={t('monthlyReport.income')}
        value={monthlyIncome}
        color={monthlyIncome > 0 ? 'success.main' : 'text.secondary'}
        hasSign
      />
      <MonthlyReportStatCell
        label={t('monthlyReport.expenses')}
        value={-monthlyExpenses}
        color={monthlyExpenses > 0 ? 'error.main' : 'text.secondary'}
        subText={t('monthlyReport.txCount', { count: expenseCount })}
      />
    </Row>
  );
};

export default MonthlyReportOverview;
