import { ATTACHMENT_MAX_PER_TRANSACTION } from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { ClientSession, Types } from 'mongoose';

import Transaction, {
  AUTOMATION_SOURCES,
  ITransaction,
  ITransactionAttachment,
} from '../models/Transaction';
import { GetTransactionsOptions } from '../schemas/transactionSchemas';
import { ITransactionPopulated } from '../types/Transaction';
import { buildTransactionQuery } from '../utils/transaction';

dayjs.extend(utc);

export const findMany = async (workspaceId: string, options: GetTransactionsOptions) => {
  const { from, to, categoryIds, paymentMethodIds, accountIds, accountId } = options;
  const resolvedAccountIds = accountIds ?? (accountId ? [accountId] : undefined);

  const query = buildTransactionQuery(
    workspaceId,
    from,
    to,
    categoryIds,
    paymentMethodIds,
    resolvedAccountIds
  );

  return await Transaction.find(query)
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .populate('fromAccount')
    .populate('toAccount')
    .lean<ITransactionPopulated[]>()
    .exec();
};

// Accounts stay unpopulated: Mongoose lets an ObjectId answer `_id`, which is all a balance reads.
export const findForBalances = async (workspaceId: string, from: Date) =>
  Transaction.find({ workspaceId: new Types.ObjectId(workspaceId), date: { $gte: from } })
    .select(
      'type amount date belongToPreviousMonth isAwaitingApproval paymentMethod account fromAccount toAccount'
    )
    .populate('paymentMethod', 'type billingDay')
    .lean<ITransactionPopulated[]>()
    .exec();

export const findAwaitingApproval = async (
  workspaceId: string,
  { accountId, before }: { accountId?: string; before?: Date } = {}
) =>
  Transaction.find({
    workspaceId: new Types.ObjectId(workspaceId),
    isAwaitingApproval: true,
    ...(accountId && { account: new Types.ObjectId(accountId) }),
    ...(before && { date: { $lt: before } }),
  })
    .sort({ date: 1 })
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .lean<ITransactionPopulated[]>()
    .exec();

export const findRecentApprovedAmounts = async (templateId: string, limit: number) => {
  const rows = await Transaction.find({
    templateId: new Types.ObjectId(templateId),
    isAwaitingApproval: { $ne: true },
  })
    .sort({ date: -1 })
    .limit(limit)
    .select('amount')
    .lean<Pick<ITransaction, 'amount'>[]>()
    .exec();

  return rows.map(row => row.amount);
};

// Matching on the flag makes approval apply once, even when two household members tap together.
export const approveAwaiting = async (
  id: string,
  data: Pick<ITransaction, 'amount' | 'importFingerprint'>,
  workspaceId: string
) =>
  Transaction.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId), isAwaitingApproval: true },
    { $set: { ...data, isAwaitingApproval: false } },
    { new: true, runValidators: true }
  )
    .lean<ITransaction>()
    .exec();

export const moveToTemplate = (
  fromTemplateId: string,
  fromDate: Date,
  data: Partial<ITransaction>,
  workspaceId: string
) =>
  Transaction.updateMany(
    {
      templateId: new Types.ObjectId(fromTemplateId),
      workspaceId: new Types.ObjectId(workspaceId),
      date: { $gte: fromDate },
    },
    { $set: data }
  );

export const findExpensesInRange = async (
  workspaceId: string,
  from: Date,
  to: Date,
  accountId?: string
) =>
  Transaction.find({
    workspaceId: new Types.ObjectId(workspaceId),
    type: 'Expense',
    date: { $gte: from, $lt: to },
    ...(accountId && { account: new Types.ObjectId(accountId) }),
  })
    .populate('category', 'name key type color icon parentId')
    .populate('paymentMethod', 'type billingDay')
    .lean<ITransactionPopulated[]>()
    .exec();

export const findById = async (id: string, workspaceId: string) =>
  Transaction.findOne({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .populate('fromAccount')
    .populate('toAccount')
    .lean<ITransactionPopulated>()
    .exec();

export const countByWorkspace = async (workspaceId: string): Promise<number> =>
  Transaction.countDocuments({ workspaceId: new Types.ObjectId(workspaceId) });

export const existsForUser = async (userId: string): Promise<boolean> =>
  !!(await Transaction.exists({ userId: new Types.ObjectId(userId) }));

export const findUserIdsWithAny = async (userIds: Types.ObjectId[]): Promise<string[]> => {
  const found = await Transaction.distinct('userId', { userId: { $in: userIds } });

  return found.map(String);
};

// Still userId-scoped: feedbackService uses it as a per-user activity heuristic.
// Flips when feedbackService refactors.
export const countByUser = async (userId: string): Promise<number> =>
  Transaction.countDocuments({ userId: new Types.ObjectId(userId) });

// userId-scoped on purpose: automation txs are personal-workspace-only, so the user's own
// automation txs == their personal queue. Matches the { userId, source, reviewedAt } index.
const needsReviewFilter = (userId: string) => ({
  userId: new Types.ObjectId(userId),
  source: { $in: AUTOMATION_SOURCES },
  reviewedAt: null,
});

export const countNeedsReview = async (userId: string): Promise<number> =>
  Transaction.countDocuments(needsReviewFilter(userId));

export const findNeedsReview = async (userId: string) =>
  Transaction.find(needsReviewFilter(userId))
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .sort({ date: -1 })
    .lean<ITransactionPopulated[]>()
    .exec();

export const findExistingFingerprints = async (
  workspaceId: string,
  fingerprints: string[]
): Promise<string[]> =>
  Transaction.distinct('importFingerprint', {
    workspaceId: new Types.ObjectId(workspaceId),
    importFingerprint: { $in: fingerprints },
  });

// Admin-only aggregations stay user-scoped — they tabulate across all users for the admin dashboard.
export const countGroupedByUser = async (): Promise<{ userId: string; count: number }[]> => {
  const rows = await Transaction.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $group: { _id: '$userId', count: { $sum: 1 } } },
  ]);

  return rows.map(row => ({ userId: row._id.toString(), count: row.count }));
};

export const findDistinctUserIds = async (): Promise<Types.ObjectId[]> =>
  Transaction.distinct('userId');

export const countDistinctImporters = async (): Promise<number> => {
  const userIds = await Transaction.distinct('userId', { importBatchId: { $ne: null } });

  return userIds.length;
};

export const insert = async (data: Omit<ITransaction, '_id'>) => {
  const transaction = new Transaction(data);

  return transaction.save();
};

// MongoDB rejects a field that is both set and removed, so removal wins over the given data.
const toUpdateQuery = (
  data: Partial<ITransaction>,
  removedFields: readonly (keyof ITransaction)[]
) => {
  if (!removedFields.length) {
    return data;
  }

  const kept = Object.entries(data).filter(
    ([field]) => !removedFields.includes(field as keyof ITransaction)
  );

  return {
    $set: Object.fromEntries(kept),
    $unset: Object.fromEntries(removedFields.map(field => [field, 1])),
  };
};

export const updateById = async (
  id: string,
  data: Partial<ITransaction>,
  workspaceId: string,
  removedFields: readonly (keyof ITransaction)[] = []
) =>
  Transaction.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    toUpdateQuery(data, removedFields),
    { new: true, runValidators: true }
  )
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .lean<ITransactionPopulated>()
    .exec();

export const remove = async (id: string, workspaceId: string) =>
  Transaction.findOneAndDelete({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .lean<ITransactionPopulated>()
    .exec();

export const findByIdsOnAccount = async (ids: string[], workspaceId: string, accountId: string) =>
  Transaction.find({
    _id: { $in: ids.map(id => new Types.ObjectId(id)) },
    workspaceId: new Types.ObjectId(workspaceId),
    account: new Types.ObjectId(accountId),
  })
    .select('_id')
    .lean()
    .exec();

export const countByPaymentMethod = async (workspaceId: string) => {
  const counts = await Transaction.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { workspaceId: new Types.ObjectId(workspaceId), paymentMethod: { $ne: null } } },
    { $group: { _id: '$paymentMethod', count: { $sum: 1 } } },
  ]);

  return new Map(counts.map(({ _id, count }) => [String(_id), count]));
};

export const insertMany = (data: Omit<ITransaction, '_id'>[]) =>
  Transaction.insertMany(data, { ordered: false });

export const deleteMany = (filter: object, session?: ClientSession) =>
  Transaction.deleteMany(filter).session(session ?? null);

export const findAllByWorkspace = async (workspaceId: string) =>
  Transaction.find({ workspaceId: new Types.ObjectId(workspaceId) })
    .lean<ITransaction[]>()
    .exec();

export type YearWrapRow = Pick<
  ITransaction,
  'name' | 'type' | 'amount' | 'templateId' | 'isAwaitingApproval' | 'isBalancingEntry'
> & { date: Date };

export const findForYearWrap = async (workspaceId: string, from: Date, to: Date) =>
  Transaction.find({
    workspaceId: new Types.ObjectId(workspaceId),
    type: 'Expense',
    date: { $gte: from, $lt: to },
  })
    .select('name type amount date templateId isAwaitingApproval isBalancingEntry')
    .lean<YearWrapRow[]>()
    .exec();

export interface TemplateRowsFrom {
  date: Date;
  occurrenceMonth?: string;
}

// Rows know which occurrence they stand for, so a moved row follows its occurrence rather than its
// date. Older rows have no occurrence month and are told apart by date alone.
export const templateRowsFromFilter = (
  templateId: string,
  workspaceId: string,
  { date, occurrenceMonth }: TemplateRowsFrom
) => ({
  templateId: new Types.ObjectId(templateId),
  workspaceId: new Types.ObjectId(workspaceId),
  ...(occurrenceMonth
    ? {
        $or: [
          { occurrenceMonth: { $gte: occurrenceMonth } },
          { occurrenceMonth: { $exists: false }, date: { $gte: date } },
        ],
      }
    : { date: { $gte: date } }),
});

export const deleteByTemplateIdFromDate = (
  templateId: string,
  workspaceId: string,
  from: TemplateRowsFrom
) => Transaction.deleteMany(templateRowsFromFilter(templateId, workspaceId, from));

// Which occurrences already have a row, whatever date that row was moved to.
export const findOccurrenceMonths = async (
  workspaceId: string,
  templateIds: string[],
  fromMonth: string,
  toMonth: string
) => {
  const rows = await Transaction.find({
    workspaceId: new Types.ObjectId(workspaceId),
    templateId: { $in: templateIds.map(id => new Types.ObjectId(id)) },
    occurrenceMonth: { $gte: fromMonth, $lte: toMonth },
  })
    .select('templateId occurrenceMonth')
    .lean<Pick<ITransaction, 'templateId' | 'occurrenceMonth'>[]>()
    .exec();

  return new Set(rows.map(row => `${row.templateId}|${row.occurrenceMonth}`));
};

export const findOneByTemplateAndMonth = (
  templateId: string,
  workspaceId: string,
  year: number,
  month: number
) => {
  const monthStart = dayjs.utc().year(year).month(month).startOf('month').toDate();
  const monthEnd = dayjs.utc().year(year).month(month).endOf('month').toDate();

  const occurrenceMonth = dayjs.utc(monthStart).format('YYYY-MM');

  return Transaction.findOne({
    templateId: new Types.ObjectId(templateId),
    workspaceId: new Types.ObjectId(workspaceId),
    $or: [
      { occurrenceMonth },
      { occurrenceMonth: { $exists: false }, date: { $gte: monthStart, $lte: monthEnd } },
    ],
  });
};

export const countByAccountId = async (workspaceId: string, accountId: string) =>
  Transaction.countDocuments(
    buildTransactionQuery(workspaceId, undefined, undefined, undefined, undefined, [accountId])
  );

export const countByCategoryId = async (
  workspaceId: string,
  categoryId: string
): Promise<number> =>
  Transaction.countDocuments({
    workspaceId: new Types.ObjectId(workspaceId),
    category: new Types.ObjectId(categoryId),
  });

export const reassignCategory = (
  workspaceId: string,
  oldId: string,
  newId: string,
  session?: ClientSession
) =>
  Transaction.updateMany(
    { workspaceId: new Types.ObjectId(workspaceId), category: new Types.ObjectId(oldId) },
    { $set: { category: new Types.ObjectId(newId) } }
  ).session(session ?? null);

export const findCategoriesInUse = async (
  workspaceId: string,
  categoryIds: string[]
): Promise<Set<string>> => {
  if (categoryIds.length === 0) {
    return new Set();
  }

  const inUse = await Transaction.distinct('category', {
    workspaceId: new Types.ObjectId(workspaceId),
    category: { $in: categoryIds.map(id => new Types.ObjectId(id)) },
  });

  return new Set(inUse.map(String));
};

const expensesOfCategory = (workspaceId: string, categoryId: string) => ({
  workspaceId: new Types.ObjectId(workspaceId),
  category: new Types.ObjectId(categoryId),
  type: 'Expense',
});

export const countExpensesOfCategory = (workspaceId: string, categoryId: string) =>
  Transaction.countDocuments(expensesOfCategory(workspaceId, categoryId)).exec();

export const findExpensesOfCategory = (
  workspaceId: string,
  categoryId: string,
  { skip, limit }: { skip: number; limit: number }
) =>
  Transaction.find(expensesOfCategory(workspaceId, categoryId))
    .sort({ date: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .select('name amount date')
    .lean<Pick<ITransaction, '_id' | 'name' | 'amount' | 'date'>[]>()
    .exec();

// The current category is part of the filter, so an expense someone else already moved stays put.
export const moveExpensesToCategory = (
  workspaceId: string,
  transactionIds: string[],
  fromCategoryId: string,
  toCategoryId: string
) =>
  Transaction.updateMany(
    {
      ...expensesOfCategory(workspaceId, fromCategoryId),
      _id: { $in: transactionIds.map(id => new Types.ObjectId(id)) },
    },
    { $set: { category: new Types.ObjectId(toCategoryId) } }
  );

export const findByIds = (ids: string[], workspaceId: string, session?: ClientSession) =>
  Transaction.find({
    _id: { $in: ids.map(id => new Types.ObjectId(id)) },
    workspaceId: new Types.ObjectId(workspaceId),
  })
    .session(session ?? null)
    .lean<ITransaction[]>()
    .exec();

export interface ExpenseCategoryChange {
  id: Types.ObjectId;
  from: Types.ObjectId | null;
  to: Types.ObjectId | null;
  // Leaves the record alone when it was edited since. Undefined skips this check.
  seenAt?: Date | null;
}

export const changeExpenseCategory = async (
  change: ExpenseCategoryChange,
  workspaceId: string,
  session: ClientSession
): Promise<boolean> => {
  const { matchedCount } = await Transaction.updateOne(
    expenseCategoryFilter(change, workspaceId),
    expenseCategoryUpdate(change)
  ).session(session);

  return matchedCount === 1;
};

// A category of null means none, which also matches a record that never had the field.
export const expenseCategoryFilter = (
  { id, from, seenAt }: ExpenseCategoryChange,
  workspaceId: string
) => ({
  _id: id,
  workspaceId: new Types.ObjectId(workspaceId),
  type: 'Expense',
  category: from,
  ...(seenAt !== undefined && { updatedAt: seenAt }),
});

export const expenseCategoryUpdate = ({ to }: ExpenseCategoryChange) =>
  to ? { $set: { category: to } } : { $unset: { category: 1 } };

// The payments of a series that were saved after a moment and still carry the category it had.
export const findSeriesPaymentsSavedAfter = (
  templateId: Types.ObjectId,
  categoryId: Types.ObjectId,
  savedAfter: Date,
  workspaceId: string,
  session: ClientSession
) =>
  Transaction.find({
    templateId,
    workspaceId: new Types.ObjectId(workspaceId),
    type: 'Expense',
    category: categoryId,
    createdAt: { $gt: savedAfter },
  })
    .select('_id')
    .session(session)
    .lean<{ _id: Types.ObjectId }[]>()
    .exec();

export const countByPaymentMethodId = async (
  workspaceId: string,
  paymentMethodId: string
): Promise<number> =>
  Transaction.countDocuments({
    workspaceId: new Types.ObjectId(workspaceId),
    paymentMethod: new Types.ObjectId(paymentMethodId),
  });

export const reassignPaymentMethod = async (workspaceId: string, oldId: string, newId: string) =>
  Transaction.updateMany(
    { workspaceId: new Types.ObjectId(workspaceId), paymentMethod: new Types.ObjectId(oldId) },
    { $set: { paymentMethod: new Types.ObjectId(newId) } }
  );

export const reassignAccount = async (workspaceId: string, oldId: string, newId: string) => {
  const workspaceObjId = new Types.ObjectId(workspaceId);

  for (const field of ['account', 'fromAccount', 'toAccount'] as const) {
    await Transaction.updateMany(
      { workspaceId: workspaceObjId, [field]: new Types.ObjectId(oldId) },
      { $set: { [field]: new Types.ObjectId(newId) } }
    );
  }
};

export const transfersBetweenFilter = (
  workspaceId: string,
  firstAccountId: string,
  secondAccountId: string
) => {
  const first = new Types.ObjectId(firstAccountId);
  const second = new Types.ObjectId(secondAccountId);

  return {
    workspaceId: new Types.ObjectId(workspaceId),
    type: 'Transfer',
    $or: [
      { fromAccount: first, toAccount: second },
      { fromAccount: second, toAccount: first },
    ],
  };
};

export const removeTransfersBetween = async (
  workspaceId: string,
  firstAccountId: string,
  secondAccountId: string
) => Transaction.deleteMany(transfersBetweenFilter(workspaceId, firstAccountId, secondAccountId));

export interface QuickChipAggregation {
  name: string;
  categoryId: Types.ObjectId;
  paymentMethodId: Types.ObjectId;
  latestAmount: number;
  latestDate: Date;
  occurrences: number;
  recencyFrequencyScore: number;
}

export const aggregateFrequentExpensePatterns = async (
  workspaceId: string,
  since: Date,
  now: Date,
  minOccurrences: number,
  limit: number
): Promise<QuickChipAggregation[]> => {
  const windowDays = Math.max(1, (now.getTime() - since.getTime()) / (1000 * 60 * 60 * 24));

  return Transaction.aggregate<QuickChipAggregation>([
    {
      $match: {
        workspaceId: new Types.ObjectId(workspaceId),
        type: 'Expense',
        date: { $gte: since, $lte: now },
        name: { $exists: true, $nin: [null, ''] },
        category: { $exists: true, $ne: null },
        paymentMethod: { $exists: true, $ne: null },
        templateId: { $in: [null, undefined] },
        frequency: { $in: [null, undefined] },
      },
    },
    { $sort: { date: -1 } },
    {
      $group: {
        _id: {
          name: '$name',
          categoryId: '$category',
          paymentMethodId: '$paymentMethod',
        },
        latestAmount: { $first: '$amount' },
        latestDate: { $first: '$date' },
        occurrences: { $sum: 1 },
        daysAgoList: {
          $push: {
            $divide: [{ $subtract: [now, '$date'] }, 1000 * 60 * 60 * 24],
          },
        },
      },
    },
    { $match: { occurrences: { $gte: minOccurrences } } },
    {
      $addFields: {
        recencyFrequencyScore: {
          $sum: {
            $map: {
              input: '$daysAgoList',
              as: 'daysAgo',
              in: {
                $divide: [1, { $add: [{ $divide: ['$$daysAgo', windowDays] }, 0.1] }],
              },
            },
          },
        },
      },
    },
    { $sort: { recencyFrequencyScore: -1 } },
    { $limit: limit },
    {
      $project: {
        _id: 0,
        name: '$_id.name',
        categoryId: '$_id.categoryId',
        paymentMethodId: '$_id.paymentMethodId',
        latestAmount: 1,
        latestDate: 1,
        occurrences: 1,
        recencyFrequencyScore: 1,
      },
    },
  ]);
};

const lastAttachmentSlotKey = `attachments.${ATTACHMENT_MAX_PER_TRANSACTION - 1}`;

export const findAttachments = async (id: string, workspaceId: string) =>
  Transaction.findOne({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .select('attachments')
    .lean<{ attachments?: ITransactionAttachment[] }>()
    .exec();

// The guard on the last slot makes the cap atomic: two concurrent uploads can't both pass it.
export const pushAttachment = async (
  id: string,
  workspaceId: string,
  attachment: ITransactionAttachment
): Promise<boolean> => {
  const result = await Transaction.updateOne(
    {
      _id: id,
      workspaceId: new Types.ObjectId(workspaceId),
      [lastAttachmentSlotKey]: { $exists: false },
    },
    { $push: { attachments: attachment } }
  );

  return result.modifiedCount === 1;
};

export const pullAttachment = (id: string, workspaceId: string, fileId: Types.ObjectId) =>
  Transaction.updateOne(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    { $pull: { attachments: { fileId } } }
  );

export const sumAttachmentBytesByUploader = async (userId: string): Promise<number> => {
  const uploadedByUser = { 'attachments.uploadedBy': new Types.ObjectId(userId) };
  const [result] = await Transaction.aggregate<{ totalBytes: number }>([
    { $match: uploadedByUser },
    { $unwind: '$attachments' },
    { $match: uploadedByUser },
    { $group: { _id: null, totalBytes: { $sum: '$attachments.size' } } },
  ]);

  return result?.totalBytes ?? 0;
};

export const findRowsWithAttachments = (filter: object) =>
  Transaction.find({ ...filter, 'attachments.0': { $exists: true } })
    .select('occurrenceMonth date attachments')
    .lean<Pick<ITransaction, 'occurrenceMonth' | 'date' | 'attachments'>[]>()
    .exec();

export const setAttachments = (
  id: string,
  workspaceId: string,
  attachments: ITransactionAttachment[]
) =>
  Transaction.updateOne(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    { $set: { attachments } }
  );

export const findAttachmentFileIds = async (filter: object): Promise<Types.ObjectId[]> => {
  const rows = await Transaction.find({ ...filter, 'attachments.0': { $exists: true } })
    .select('attachments.fileId')
    .lean<{ attachments: Pick<ITransactionAttachment, 'fileId'>[] }[]>()
    .exec();

  return rows.flatMap(row => row.attachments.map(attachment => attachment.fileId));
};
