import { useTranslation } from 'react-i18next';

import CurrencyText from '@/components/shared/ui/CurrencyText';
import RetrospectiveLayout, {
  NET_TEXT,
} from '@/pages/Overview/MonthlyFinancialOverview/RetrospectiveOverview/RetrospectiveLayout';

interface RetrospectiveOverviewProps {
  income: number;
  expenses: number;
}

const formatAmount = (amount: number, language: string): string =>
  Math.round(amount).toLocaleString(language, { maximumFractionDigits: 0 });

const buildSubtitleKey = (net: number, income: number): { key: string; percent?: number } => {
  if (income <= 0) {
    return { key: 'retrospectiveOverview.noIncome' };
  }

  if (net === 0) {
    return { key: 'retrospectiveOverview.brokeEven' };
  }

  const percent = Math.round((Math.abs(net) / income) * 1000) / 10;

  return {
    key: net > 0 ? 'retrospectiveOverview.savedPercent' : 'retrospectiveOverview.overspentPercent',
    percent,
  };
};

const RetrospectiveOverview = ({ income, expenses }: RetrospectiveOverviewProps) => {
  const { t, i18n } = useTranslation('overview');
  const net = income - expenses;
  const { key, percent } = buildSubtitleKey(net, income);

  return (
    <RetrospectiveLayout
      net={<CurrencyText value={net} {...NET_TEXT} hasColor hasSign />}
      subtitle={t(key, { percent })}
      income={`${formatAmount(income, i18n.language)} ₪`}
      expenses={`${formatAmount(expenses, i18n.language)} ₪`}
    />
  );
};

export default RetrospectiveOverview;
