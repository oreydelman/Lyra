// PREVIEW ONLY, never merged: answers every request from sample data.
import dayjs from 'dayjs';
import api from '@/api/axios';
import { buildSampleWrap } from '@/components/features/yearWrap/sample/buildSampleWrap';
import wrapTexts from '@/locales/he/yearWrap.json';

const id = (n: number) => n.toString(16).padStart(24, '0');
const cat = (n: number, name: string, type: string, color: string, icon: string) => ({ _id: id(n), name, type, color, icon });
let categories = [
  cat(1, 'משכורת', 'Income', '#4caf50', 'AttachMoney'),
  cat(2, 'דיור', 'Expense', '#3f51b5', 'Home'),
  cat(3, 'סופר', 'Expense', '#8bc34a', 'ShoppingCart'),
  cat(4, 'מסעדות', 'Expense', '#ff9800', 'Restaurant'),
  cat(5, 'תחבורה', 'Expense', '#03a9f4', 'DirectionsCar'),
  cat(6, 'בילויים', 'Expense', '#e91e63', 'SportsEsports'),
  cat(7, 'טיול ליפן', 'Savings', '#009688', 'Flight'),
  cat(8, 'קרן חירום', 'Savings', '#ff5722', 'Savings'),
  cat(9, 'פרילנס', 'Income', '#2196f3', 'Work'),
  cat(10, 'חוגים', 'Expense', '#9c27b0', 'School'),
];
const pm = { _id: id(20), name: 'העברה בנקאית', type: 'Bank Transfer', isPrimary: true, createdAt: '', updatedAt: '' };
const card = { _id: id(21), name: 'ויזה', type: 'Credit Card', billingDay: 10, lastFourDigits: '4821', isPrimary: false, createdAt: '', updatedAt: '' };
const account = {
  _id: id(30), name: 'חשבון ראשי', balance: 8450, currency: 'ILS', isPrimary: true, checkpointBalance: 8450,
  checkpointDate: dayjs().subtract(2, 'day').toISOString(), lastVerifiedAt: dayjs().subtract(2, 'day').toISOString(),
};
const user = {
  _id: id(40), email: 'demo@example.com', name: 'דנה כהן', role: 'user', isPremium: true, displayCurrency: 'ILS',
  hasCompletedOnboarding: true, hasPassword: true, acceptedTermsAt: '2026-01-01T00:00:00Z', consentVersion: '1.0',
  analyticsConsent: 'rejected', activeWorkspaceId: id(50), premiumGiftSeenAt: '2026-01-01T00:00:00Z',
};
const workspace = { _id: id(50), name: 'אישי', type: 'personal', currency: 'ILS' };

let nextId = 1000;
const make = (date: dayjs.Dayjs, name: string, amount: number, c: number, extra = {}) => ({
  _id: id(nextId++), name, amount, date: date.format('YYYY-MM-DD') + 'T00:00:00.000Z',
  type: c === 1 ? 'Income' : 'Expense', category: categories[c - 1], paymentMethod: c === 3 ? card : pm, account,
  source: 'manual', createdAt: date.toISOString(), updatedAt: date.toISOString(), reviewedAt: '2026-01-01', ...extra,
});
const SHOPS: [string, number, number][] = [
  ['קפה', 18, 4], ['סופר פארם', 86, 3], ['רב-קו', 50, 5], ['שופרסל', 342, 3], ['סרט', 48, 6], ['ארוחת ערב', 164, 4],
  ['דלק', 230, 5], ['ירקות', 74, 3], ['פיצה', 92, 4], ['הופעה', 180, 6], ['מאפייה', 36, 4], ['מונית', 58, 5],
];
let transactions = [-3, -2, -1, 0, 1].flatMap(offset => {
  const month = dayjs().add(offset, 'month').startOf('month');
  const isFuture = offset > 0;
  const lastDay = offset === 0 ? dayjs().date() : month.daysInMonth();
  const fixed = [
    make(month, 'משכורת', 12000 + offset * 150, 1),
    make(month, 'שכר דירה', 4200, 2, { templateId: id(60), frequency: 'Monthly', isVirtual: isFuture }),
  ];

  return isFuture ? fixed : [
    ...fixed,
    ...SHOPS.map(([name, amount, c], i) => make(month.date(Math.max(1, lastDay - Math.floor(i * lastDay / 12))), name, amount + ((offset + 3) * 7 * (i % 3)), c)),
  ];
});

const goals = [
  { n: 70, name: 'טיול ליפן', icon: 'Flight', color: '#009688', targetAmount: 18000, currentValue: 7400, c: 7, months: 9 },
  { n: 71, name: 'קרן חירום', icon: 'Savings', color: '#ff5722', targetAmount: 30000, currentValue: 21500, c: 8, months: 14 },
  { n: 72, name: 'רכב חדש', icon: 'DirectionsCar', color: '#3f51b5', targetAmount: 60000, currentValue: 9000, c: 5, months: 30 },
].map(({ n, c, months, ...goal }) => ({
  ...goal, _id: id(n), userId: user._id, initialAmount: 0, expectedAnnualReturn: 0, importance: 'high', description: null,
  targetDate: dayjs().add(months, 'month').toISOString(), categoryId: categories[c - 1]._id, status: 'active',
  category: categories[c - 1], createdAt: dayjs().subtract(6, 'month').toISOString(), updatedAt: '',
}));

const inMonth = (year: string | null, month: string | null) =>
  transactions.filter(({ date }) => (!year || dayjs(date).year() === +year) && (!month || dayjs(date).month() + 1 === +month));
const sum = (rows: typeof transactions, type: string) => rows.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
const signed = (t: { type: string; amount: number }) => (t.type === 'Income' ? t.amount : -t.amount);

const list = (q: URLSearchParams) => {
  let rows = inMonth(q.get('year'), q.get('month'));
  const type = q.get('type');
  const search = q.get('search');
  const cats = q.get('categoryIds');
  if (type) rows = rows.filter(t => t.type === type);
  if (search) rows = rows.filter(t => t.name.includes(search));
  if (cats) rows = rows.filter(t => cats.split(',').includes(t.category._id));
  if (q.get('sort') === 'desc') rows = rows.filter(t => !dayjs(t.date).isAfter(dayjs(), 'day'));
  rows = [...rows].sort((a, b) => b.date.localeCompare(a.date) || b._id.localeCompare(a._id));
  const limit = Number(q.get('limit') ?? 1000);
  const page = Number(q.get('page') ?? 1);

  return {
    data: rows.slice((page - 1) * limit, page * limit),
    pagination: { total: rows.length, page, limit, totalPages: Math.max(1, Math.ceil(rows.length / limit)) },
    totals: { income: sum(rows, 'Income'), expenses: sum(rows, 'Expense'), net: sum(rows, 'Income') - sum(rows, 'Expense') },
  };
};

const calendar = (q: URLSearchParams) => {
  const from = dayjs(q.get('from'));
  const days = Array.from({ length: dayjs(q.get('to')).diff(from, 'day') + 1 }, (_, i) => {
    const date = from.add(i, 'day').format('YYYY-MM-DD');
    const events = transactions.filter(t => t.date.startsWith(date)).map(t => ({
      id: t._id, kind: t.type === 'Income' ? 'income' : 'expense', name: t.name, amount: t.amount, isVirtual: false,
      paymentMethodType: t.paymentMethod.type, lastFourDigits: null, transactionCount: 1,
    }));

    return { date, balance: null, isProjected: dayjs(date).isAfter(dayjs()), events };
  });

  return { days, upcoming: days.filter(d => dayjs(d.date).isAfter(dayjs())).flatMap(d => d.events.map(event => ({ date: d.date, event }))) };
};

const projection = (goal: (typeof goals)[number]) => {
  const months = dayjs(goal.targetDate).diff(dayjs(), 'month') + 1;
  const monthly = Math.round((goal.targetAmount - goal.currentValue) / months);

  return {
    goal, currentValue: goal.currentValue, monthsRemaining: months, requiredMonthlyContribution: monthly,
    projectedFinalValue: goal.targetAmount, onTrack: true, shortfall: 0,
    contributionsByMonth: [0, 1, 2, 3].map(i => ({ month: dayjs().subtract(i, 'month').format('YYYY-MM'), amount: monthly + i * 40 })),
    projectionPoints: Array.from({ length: months + 7 }, (_, i) => ({
      date: dayjs().add(i - 6, 'month').toISOString(), type: i <= 6 ? 'actual' : 'projected',
      value: i <= 6 ? (goal.currentValue * i) / 6 : goal.currentValue + monthly * (i - 6),
    })),
  };
};

const createTransaction = (body: Record<string, unknown>) => {
  if (/fail|שגיאה/.test(String(body.name))) throw new Error('rejected');
  const created = make(dayjs(String(body.date).slice(0, 10)), String(body.name), Number(body.amount), 1, {
    type: body.type, category: categories.find(c => c._id === body.categoryId) ?? categories[2],
    paymentMethod: body.paymentMethodId === card._id ? card : pm, note: body.note,
  });
  transactions = [...transactions, created];
  account.balance += signed(created);

  return { transaction: created, accounts: [{ ...account }] };
};

const removeTransaction = (transactionId: string) => {
  const removed = transactions.find(t => t._id === transactionId);
  transactions = transactions.filter(t => t !== removed);
  if (removed) account.balance -= signed(removed);

  return { accounts: [{ ...account }] };
};

const budgets: Record<string, number> = { [id(3)]: 1200, [id(4)]: 600, [id(6)]: 400 };
const impact = (cid: string) => ({
  expenseCount: transactions.filter(t => t.category._id === cid && !(t as { isVirtual?: boolean }).isVirtual).length,
  recurringCount: cid === id(2) || cid === id(1) ? 1 : 0,
  budgets: budgets[cid] ? [0, 1].map(i => { const d = dayjs().add(i, 'month'); return { year: d.year(), month: d.month() + 1, limit: budgets[cid] }; }) : [],
});
const createCategory = (body: Record<string, unknown>) => {
  const created = cat(nextId++, String(body.name), String(body.type), String(body.color), String(body.icon));
  categories = [...categories, created];

  return created;
};
const removeCategory = (cid: string, q: URLSearchParams) => {
  const target = categories.find(c => c._id === q.get('moveTo'));
  if (target) {
    transactions = transactions.map(t => (t.category._id === cid ? { ...t, category: target } : t));
  }
  delete budgets[cid];
  categories = categories.filter(c => c._id !== cid);

  return {};
};

const answer = (method: string, path: string, q: URLSearchParams, body: Record<string, unknown>): unknown => {
  const goalId = path.match(/^\/api\/goals\/([0-9a-f]{24})/)?.[1];
  if (method === 'post' && path === '/api/transactions') return createTransaction(body);
  if (method === 'delete' && path.startsWith('/api/transactions/')) return removeTransaction(path.split('/').pop()!);
  if (method === 'post' && path === '/api/categories') return createCategory(body);
  const categoryId = path.match(/^\/api\/categories\/([0-9a-f]{24})/)?.[1];
  if (method === 'delete' && categoryId) return removeCategory(categoryId, q);
  if (method === 'get' && categoryId && path.endsWith('/impact')) return impact(categoryId);
  if (method !== 'get') return {};
  if (goalId) { const goal = goals.find(g => g._id === goalId)!; return path.endsWith('projection') ? projection(goal) : goal; }
  if (path.endsWith('/forecast')) return { currentBalance: account.balance, expectedIncome: 0, expectedExpenses: 640, projectedBalance: account.balance - 640 };

  switch (path) {
    case '/api/year-wrap': return location.hash === '#few' ? { year: 2026, wrap: { kind: 'notEnough' } } : { year: 2026, wrap: buildSampleWrap(2026, wrapTexts.sample as never) };
    case '/api/notifications': return location.hash === '#after' ? [] : [{ id: 'year-wrap-2026', type: 'yearWrap', section: 'update', createdAt: '2026-12-20T00:00:00Z', data: { year: 2026, isSeen: false } }];
    case '/api/auth/me': return user;
    case '/api/accounts': return [{ ...account }];
    case '/api/categories': return categories;
    case '/api/payment-methods': return [pm, card];
    case '/api/workspaces': return [{ workspace, role: 'owner', memberCount: 1, members: [], pendingInvitations: [] }];
    case '/api/transactions': return list(q);
    case '/api/transactions/count': return { total: transactions.length, recurringTemplates: 1 };
    case '/api/transactions/review-count': return { count: 0 };
    case '/api/transactions/summary': { const rows = inMonth(q.get('year'), q.get('month')); return { monthlyIncome: sum(rows, 'Income'), monthlyExpenses: sum(rows, 'Expense') }; }
    case '/api/transactions/calendar': return calendar(q);
    case '/api/transactions/category-trends': return { periods: [], asOf: dayjs().format('YYYY-MM-DD'), categories: [] };
    case '/api/transactions/quick-chips': return [
      { id: 'a', name: 'קפה', amount: 18, categoryId: categories[3]._id, paymentMethodId: pm._id, isSeed: false },
      { id: 'b', name: 'סופר', amount: 210, categoryId: categories[2]._id, paymentMethodId: pm._id, isSeed: false },
    ];
    case '/api/budgets': return [[3, 1200], [4, 600], [6, 400]].map(([c, limit]) => ({ _id: id(80 + c), userId: user._id, categoryId: id(c), year: Number(q.get('year')), month: Number(q.get('month')), limit, createdAt: '', updatedAt: '' }));
    case '/api/goals': return q.get('status') && q.get('status') !== 'active' ? [] : goals;
    case '/api/users/me/storage': return { used: 0, limit: 1 };
    default: return /eligib/.test(path) ? { eligible: false, isEligible: false } : [];
  }
};

declare global { interface Window { __delay?: number; __requests?: string[] } }

export const startFakeServer = () => {
  try {
    localStorage.setItem('token', 'demo');
    localStorage.setItem('user', JSON.stringify(user));
  } catch { /* storage can be off in a sandboxed frame */ }
  window.__requests = [];
  api.defaults.adapter = async config => {
    const url = new URL(config.url!, 'http://demo.invalid');
    const method = (config.method ?? 'get').toLowerCase();
    window.__requests!.push(`${method} ${url.pathname}${url.search}`);
    await new Promise(resolve => setTimeout(resolve, window.__delay ?? 250));
    const data = answer(method, url.pathname, url.searchParams, config.data ? JSON.parse(config.data as string) : {});

    return { data: { success: true, data: structuredClone(data) }, status: 200, statusText: 'OK', headers: {}, config };
  };
};
