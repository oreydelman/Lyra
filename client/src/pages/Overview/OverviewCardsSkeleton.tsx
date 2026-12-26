import BudgetsOverviewSkeleton from '@/pages/Overview/BudgetsOverview/BudgetsOverviewSkeleton';
import MoneyCalendarSkeleton from '@/pages/Overview/MoneyCalendar/MoneyCalendarSkeleton';
import BalanceCardSkeleton from '@/pages/Overview/MonthlyFinancialOverview/BalanceCardSkeleton';
import OverviewCardsLayout from '@/pages/Overview/OverviewCardsLayout';
import { useOverviewFilters } from '@/pages/Overview/OverviewFiltersProvider';
import RecentTransactionsSkeleton from '@/pages/Overview/RecentTransactions/RecentTransactionsSkeleton';
import TopCategoriesChartSkeleton from '@/pages/Overview/TopSpendingCategories/TopCategoriesChartSkeleton';

const OverviewCardsSkeleton = () => {
  const { date } = useOverviewFilters();

  return (
    <OverviewCardsLayout
      balance={<BalanceCardSkeleton month={date} />}
      calendar={<MoneyCalendarSkeleton month={date} />}
      budgets={<BudgetsOverviewSkeleton />}
      topCategories={<TopCategoriesChartSkeleton month={date} />}
      recentTransactions={<RecentTransactionsSkeleton />}
    />
  );
};

export default OverviewCardsSkeleton;
