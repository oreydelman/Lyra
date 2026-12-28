import type { IMcpCategoryChange } from '../../../models/McpCategoryBatch';
import type { IRecurringTemplate } from '../../../models/RecurringTemplate';
import type { ITransaction } from '../../../models/Transaction';
import { toObjectIdOrNull } from '../../../utils/objectId';
import { findNextOccurrence } from '../../recurring/buildFixedExpenses';
import { getOccurrenceMonth } from '../../recurring/installments';
import { CategoryEntry, resolveTarget } from './categoryDirectory';

export interface ChangeRequest {
  transactionId: string;
  category: string;
  includeFuturePayments?: boolean;
}

// What the ids stand for, already limited to the connected household.
export interface PlanSources {
  categories: CategoryEntry[];
  transactions: Map<string, ITransaction>;
  templates: Map<string, IRecurringTemplate>;
  // Projected ids whose payment really is still to come.
  upcomingIds: Set<string>;
  today: Date;
}

export interface PlannedChange extends IMcpCategoryChange {
  transactionId: string;
  amountCents: number;
}

export interface ChangePlan {
  changes: PlannedChange[];
  alreadyInPlace: { transactionId: string; name: string; category: string; isSeries: boolean }[];
  problems: string[];
}

const PROJECTED_ID = /^virtual-([0-9a-f]{24})-(\d{4})-(\d{1,2})$/i;
const TRANSFER_HALF_ID = /^[0-9a-f]{24}-(in|out)$/i;

export const parseProjectedId = (id: string) => {
  const match = PROJECTED_ID.exec(id);

  return match && { templateId: match[1], year: Number(match[2]), month: Number(match[3]) };
};

export const planChanges = (requests: ChangeRequest[], sources: PlanSources): ChangePlan => {
  const plan: ChangePlan = { changes: [], alreadyInPlace: [], problems: [] };
  const seenIds = new Set<string>();
  const seriesTargets = new Map<string, { transactionId: string; category: CategoryEntry }>();

  for (const request of requests) {
    if (seenIds.has(request.transactionId)) {
      plan.problems.push(`${request.transactionId}: appears twice in the list.`);
      continue;
    }

    seenIds.add(request.transactionId);
    planOne(request, sources, seriesTargets, plan);
  }

  return plan;
};

const planOne = (
  request: ChangeRequest,
  sources: PlanSources,
  seriesTargets: Map<string, { transactionId: string; category: CategoryEntry }>,
  plan: ChangePlan
) => {
  const picked = findPicked(request, sources);

  if ('problem' in picked) {
    plan.problems.push(`${request.transactionId}: ${picked.problem}`);
    return;
  }

  const { payment, series } = picked;
  const label = `${request.transactionId} ("${(payment ?? series)?.name ?? ''}")`;
  const resolved = resolveTarget(request.category, sources.categories);

  if ('problem' in resolved) {
    plan.problems.push(`${label}: ${resolved.problem}`);
    return;
  }

  const { target } = resolved;
  const savings = [payment, series].find(record => isInSavings(record, sources.categories));

  if (savings) {
    plan.problems.push(`${label}: is in a savings category, which only the user can change.`);
    return;
  }

  if (payment) {
    addChange(request, 'payment', payment, target, sources, plan);
  }

  if (!series) {
    return;
  }

  const templateId = String(series._id);
  const earlier = seriesTargets.get(templateId);

  if (earlier && earlier.category.id !== target.id) {
    plan.problems.push(
      `${label}: its future payments are also sent to "${earlier.category.fullName}" by ${earlier.transactionId}. One series has one category.`
    );
    return;
  }

  if (!earlier) {
    seriesTargets.set(templateId, { transactionId: request.transactionId, category: target });
    addChange(request, 'series', series, target, sources, plan);
  }
};

type Picked = { problem: string } | { payment?: ITransaction; series?: IRecurringTemplate };

const findPicked = (request: ChangeRequest, sources: PlanSources): Picked => {
  if (TRANSFER_HALF_ID.test(request.transactionId)) {
    return { problem: 'is a transfer. Only expenses can change category.' };
  }

  const projected = parseProjectedId(request.transactionId);

  return projected
    ? findProjected(request, projected.templateId, sources)
    : findSaved(request, sources);
};

const findProjected = (
  { transactionId, includeFuturePayments }: ChangeRequest,
  templateId: string,
  sources: PlanSources
): Picked => {
  const series = sources.templates.get(templateId);

  if (!series || !sources.upcomingIds.has(transactionId)) {
    return {
      problem:
        'is not an upcoming payment of this household any more. It may have been saved since, so search again.',
    };
  }

  if (!includeFuturePayments) {
    return {
      problem:
        'is projected and not saved yet, so it can\'t change alone. Set includeFuturePayments to change every payment of the series that is not saved yet.',
    };
  }

  return checkSeries(series, sources.today);
};

const findSaved = (
  { transactionId, includeFuturePayments }: ChangeRequest,
  sources: PlanSources
): Picked => {
  const payment = sources.transactions.get(transactionId);

  if (!payment) {
    return { problem: 'is not a transaction of this household. Search again for its id.' };
  }

  if (payment.type !== 'Expense') {
    return { problem: `is ${describeType(payment.type)}. Only expenses can change category.` };
  }

  if (!includeFuturePayments) {
    return { payment };
  }

  const series = payment.templateId && sources.templates.get(String(payment.templateId));

  if (!series) {
    return { problem: 'is not a recurring payment, so it has no future payments.' };
  }

  const checked = checkSeries(series, sources.today);

  return 'problem' in checked ? checked : { payment, ...checked };
};

const describeType = (type: ITransaction['type']) => (type === 'Income' ? 'income' : 'a transfer');

const checkSeries = (series: IRecurringTemplate, today: Date): Picked => {
  if (series.type !== 'Expense') {
    return { problem: 'belongs to a series that is not an expense.' };
  }

  if (!hasUnsavedPayments(series, today)) {
    return { problem: 'belongs to a series that has ended, so it has no future payments.' };
  }

  return { series };
};

const DAY_MS = 24 * 60 * 60 * 1000;

const hasUnsavedPayments = (series: IRecurringTemplate, today: Date) => {
  if (!series.isActive) {
    return false;
  }

  const next = findNextOccurrence(series, today);
  const isSaved =
    next && series.lastGeneratedDate && toMonth(series.lastGeneratedDate) >= toMonth(next);

  return isSaved
    ? findNextOccurrence(series, new Date(next.getTime() + DAY_MS)) !== null
    : next !== null;
};

const toMonth = (date: Date) => new Date(date).toISOString().slice(0, 7);

const isInSavings = (
  record: { category?: unknown } | undefined,
  categories: CategoryEntry[]
): boolean =>
  !!record?.category &&
  categories.find(entry => entry.id === String(record.category))?.type === 'Savings';

const addChange = (
  { transactionId }: ChangeRequest,
  kind: IMcpCategoryChange['kind'],
  record: ITransaction | IRecurringTemplate,
  target: CategoryEntry,
  { categories }: PlanSources,
  plan: ChangePlan
) => {
  const fromId = record.category ? String(record.category) : null;
  const name = record.name ?? '';

  if (fromId === target.id) {
    plan.alreadyInPlace.push({
      transactionId,
      name,
      category: target.fullName,
      isSeries: kind === 'series',
    });
    return;
  }

  plan.changes.push({
    kind,
    transactionId,
    targetId: toObjectIdOrNull(String(record._id))!,
    name,
    amountCents: record.amount,
    ...(kind === 'payment' && describePayment(record as ITransaction)),
    fromCategoryId: toObjectIdOrNull(fromId),
    fromCategoryName: categories.find(entry => entry.id === fromId)?.fullName ?? null,
    toCategoryId: toObjectIdOrNull(target.id)!,
    toCategoryName: target.fullName,
    seenAt: record.updatedAt ?? null,
  });
};

const describePayment = (payment: ITransaction) => ({
  date: payment.date,
  ...(payment.templateId && {
    templateId: payment.templateId,
    occurrenceMonth: getOccurrenceMonth(payment),
  }),
});
