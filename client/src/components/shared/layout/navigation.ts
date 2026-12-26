import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import BugReportIcon from '@mui/icons-material/BugReport';
import CalculateIcon from '@mui/icons-material/Calculate';
import CategoryIcon from '@mui/icons-material/Category';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import RequestQuoteIcon from '@mui/icons-material/RequestQuote';
import SavingsIcon from '@mui/icons-material/Savings';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import type { AppNavigation, NavItem, NavSection } from '@oreydelman/myui/shell';
import { TFunction } from 'i18next';

import { ROUTES } from '@/constants/Routes';

interface NavigationOptions {
  t: TFunction<'sidebar'>;
  isAdminUser: boolean;
  reviewCount: number;
}

const buildItems = (t: TFunction<'sidebar'>, reviewCount: number) => ({
  overview: { title: t('overview'), icon: DashboardIcon, route: ROUTES.OVERVIEW_URL },
  transactions: {
    title: t('transactions'),
    icon: RequestQuoteIcon,
    route: ROUTES.TRANSACTIONS_URL,
    badge: reviewCount,
  },
  fixedExpenses: {
    title: t('fixedExpenses'),
    icon: EventRepeatIcon,
    route: ROUTES.FIXED_EXPENSES_URL,
  },
  budgets: { title: t('budgets'), icon: SavingsIcon, route: ROUTES.BUDGETS_URL },
  goals: { title: t('goals'), icon: TrackChangesIcon, route: ROUTES.GOALS_URL },
  investments: { title: t('investments'), icon: ShowChartIcon, route: ROUTES.INVESTMENTS_URL },
  calculators: {
    title: t('calculators'),
    icon: CalculateIcon,
    route: ROUTES.TOOLS_NET_SALARY_URL,
    matchPrefix: ROUTES.TOOLS_URL,
  },
  importFile: { title: t('importFile'), icon: UploadFileIcon, route: ROUTES.IMPORT_URL },
  chat: { title: t('chat'), icon: SmartToyIcon, route: ROUTES.CHAT_URL, badge: 'NEW' },
});

const buildManageItems = (t: TFunction<'sidebar'>): NavItem[] => [
  { title: t('accounts'), icon: AccountBalanceWalletIcon, route: ROUTES.ACCOUNTS_URL },
  { title: t('categories'), icon: CategoryIcon, route: ROUTES.CATEGORIES_URL },
  { title: t('paymentMethods'), icon: CreditCardIcon, route: ROUTES.PAYMENT_METHODS_URL },
];

const buildAdminItems = (t: TFunction<'sidebar'>): NavItem[] => [
  { title: t('admin'), icon: AdminPanelSettingsIcon, route: ROUTES.ADMIN_KPIS_URL },
  { title: t('adminDebug'), icon: BugReportIcon, route: ROUTES.ADMIN_DEBUG_URL },
];

export const buildNavigation = ({
  t,
  isAdminUser,
  reviewCount,
}: NavigationOptions): AppNavigation => {
  const items = buildItems(t, reviewCount);
  const manageItems = buildManageItems(t);
  const adminItems = [...buildAdminItems(t), items.chat];

  const adminSidebarSection: NavSection = {
    id: 'admin',
    title: t('admin'),
    icon: AdminPanelSettingsIcon,
    items: adminItems,
  };
  const adminDrawerSection: NavSection = {
    id: 'admin',
    title: t('admin'),
    items: adminItems,
  };

  return {
    sidebar: [
      { id: 'daily', items: [items.overview, items.transactions, items.fixedExpenses] },
      { id: 'plan', title: t('plan'), items: [items.budgets, items.goals] },
      { id: 'growth', title: t('growth'), items: [items.investments, items.calculators] },
      { id: 'manage', title: t('manage'), icon: ManageAccountsIcon, items: manageItems },
      ...(isAdminUser ? [adminSidebarSection] : []),
    ],
    drawer: [
      {
        id: 'main',
        items: [items.importFile, items.fixedExpenses, items.investments, items.calculators],
      },
      { id: 'manage', title: t('manage'), items: manageItems },
      ...(isAdminUser ? [adminDrawerSection] : []),
    ],
    bottom: [items.overview, items.transactions, items.budgets, items.goals],
  };
};
