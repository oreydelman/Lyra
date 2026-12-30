import { ClientSession, Types } from 'mongoose';

import RecurringTemplate, { IRecurringTemplate } from '../models/RecurringTemplate';
import { IRecurringTemplatePopulated } from '../types/RecurringTemplate';
import {
  ExpenseCategoryChange,
  expenseCategoryFilter,
  expenseCategoryUpdate,
} from './transactionRepository';

export const findMany = async (workspaceId: string) =>
  RecurringTemplate.find({ workspaceId: new Types.ObjectId(workspaceId) })
    .sort({ createdAt: -1 })
    .lean<IRecurringTemplate[]>()
    .exec();

export const findByIds = async (
  ids: Types.ObjectId[],
  workspaceId: string,
  session?: ClientSession
) =>
  RecurringTemplate.find({ _id: { $in: ids }, workspaceId: new Types.ObjectId(workspaceId) })
    .session(session ?? null)
    .lean<IRecurringTemplate[]>()
    .exec();

export const findInstallmentsByIds = async (ids: string[], workspaceId: string) =>
  RecurringTemplate.find({
    _id: { $in: ids },
    workspaceId: new Types.ObjectId(workspaceId),
    installmentCount: { $exists: true },
  })
    .select('startDate installmentCount firstInstallmentNumber')
    .lean<
      Pick<
        IRecurringTemplate,
        '_id' | 'startDate' | 'installmentCount' | 'firstInstallmentNumber'
      >[]
    >()
    .exec();

export const findById = async (id: string, workspaceId: string) =>
  RecurringTemplate.findOne({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .lean<IRecurringTemplate>()
    .exec();

// Still userId-scoped: cron-driven generator runs per user (flips when the cron path moves to workspace iteration).
export const findActiveByUser = async (userId: string) =>
  RecurringTemplate.find({ userId: new Types.ObjectId(userId), isActive: true })
    .sort({ createdAt: -1 })
    .lean<IRecurringTemplate[]>()
    .exec();

export const countActiveByWorkspace = async (workspaceId: string): Promise<number> =>
  RecurringTemplate.countDocuments({
    workspaceId: new Types.ObjectId(workspaceId),
    isActive: true,
  });

export const findUserIdsWithActiveTemplates = async (): Promise<string[]> => {
  const userIds = await RecurringTemplate.distinct('userId', { isActive: true });

  return userIds.map((id: Types.ObjectId) => id.toString());
};

export const findActiveForDateRange = async (workspaceId: string, from: Date, to: Date) =>
  RecurringTemplate.find({
    workspaceId: new Types.ObjectId(workspaceId),
    isActive: true,
    startDate: { $lte: to },
    $or: [{ endDate: { $gte: from } }, { endDate: null }],
  })
    .lean<IRecurringTemplate[]>()
    .exec();

export const findActiveForDateRangePopulated = async (
  workspaceId: string,
  from: Date,
  to: Date
) =>
  RecurringTemplate.find({
    workspaceId: new Types.ObjectId(workspaceId),
    isActive: true,
    startDate: { $lte: to },
    $or: [{ endDate: { $gte: from } }, { endDate: null }],
  })
    .populate('category')
    .populate('paymentMethod')
    .populate('account')
    .populate('fromAccount')
    .populate('toAccount')
    .lean<IRecurringTemplatePopulated[]>()
    .exec();

export const findActiveExpensesPopulated = async (workspaceId: string) =>
  RecurringTemplate.find({
    workspaceId: new Types.ObjectId(workspaceId),
    isActive: true,
    type: 'Expense',
  })
    .populate('category')
    .populate('paymentMethod')
    .lean<IRecurringTemplatePopulated[]>()
    .exec();

// Mongoose drops undefined values from updates, so cleared details need an explicit $unset.
export const replaceFixedExpenseDetails = async (
  id: string,
  details: Pick<IRecurringTemplate, 'kind' | 'providerId' | 'cancelUrl' | 'billType'>,
  workspaceId: string
) => {
  const entries = Object.entries(details);
  const set = Object.fromEntries(entries.filter(([, value]) => value !== undefined));
  const unset = Object.fromEntries(
    entries.filter(([, value]) => value === undefined).map(([key]) => [key, 1])
  );

  return RecurringTemplate.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    { $set: set, $unset: unset },
    { new: true, runValidators: true }
  )
    .lean<IRecurringTemplate>()
    .exec();
};

// Mongoose drops undefined values from updates, so removing an end date needs an explicit $unset.
export const setSeriesEnd = async (
  id: string,
  { endDate, lastGeneratedDate }: { endDate: Date | null; lastGeneratedDate?: Date | null },
  workspaceId: string
) =>
  RecurringTemplate.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    {
      $set: { lastGeneratedDate, ...(endDate && { endDate }) },
      ...(!endDate && { $unset: { endDate: 1 } }),
    },
    { new: true, runValidators: true }
  )
    .lean<IRecurringTemplate>()
    .exec();

export const findActiveStartingOn = async (startDate: Date, workspaceId: string) =>
  RecurringTemplate.find({
    workspaceId: new Types.ObjectId(workspaceId),
    isActive: true,
    startDate,
  })
    .lean<IRecurringTemplate[]>()
    .exec();

export const insert = async (data: Omit<IRecurringTemplate, '_id'>) => {
  const template = new RecurringTemplate(data);

  return template.save();
};

export const updateById = async (
  id: string,
  data: Partial<IRecurringTemplate>,
  workspaceId: string
) =>
  RecurringTemplate.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    data,
    { new: true, runValidators: true }
  )
    .lean<IRecurringTemplate>()
    .exec();

// updateByIdForUser: still-userId-scoped variant used by the per-user cron generator + debug snapshot restore.
// Same logical guard as updateById, just keyed on userId. Drops when the consuming paths flip.
export const updateByIdForUser = async (
  id: string,
  data: Partial<IRecurringTemplate>,
  userId: string
) =>
  RecurringTemplate.findOneAndUpdate(
    { _id: id, userId: new Types.ObjectId(userId) },
    data,
    { new: true, runValidators: true }
  )
    .lean<IRecurringTemplate>()
    .exec();

export const remove = async (id: string, workspaceId: string) =>
  RecurringTemplate.findOneAndDelete({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .lean<IRecurringTemplate>()
    .exec();

export const deleteMany = (filter: object, session?: ClientSession) =>
  RecurringTemplate.deleteMany(filter).session(session ?? null);

export const countByUser = async (userId: string): Promise<number> =>
  RecurringTemplate.countDocuments({ userId: new Types.ObjectId(userId) });

export const addSkippedMonth = async (id: string, workspaceId: string, month: string) =>
  RecurringTemplate.updateOne(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    { $addToSet: { skippedMonths: month } }
  ).exec();

export const countByCategory = (workspaceId: string, categoryId: string) =>
  RecurringTemplate.countDocuments({
    workspaceId: new Types.ObjectId(workspaceId),
    category: new Types.ObjectId(categoryId),
    isActive: true,
  }).exec();

export const reassignCategory = (
  workspaceId: string,
  oldId: string,
  newId: string,
  session?: ClientSession
) =>
  RecurringTemplate.updateMany(
    { workspaceId: new Types.ObjectId(workspaceId), category: new Types.ObjectId(oldId) },
    { $set: { category: new Types.ObjectId(newId) } }
  ).session(session ?? null);

export const changeExpenseCategory = async (
  change: ExpenseCategoryChange,
  workspaceId: string,
  session: ClientSession
): Promise<boolean> => {
  const { matchedCount } = await RecurringTemplate.updateOne(
    expenseCategoryFilter(change, workspaceId),
    expenseCategoryUpdate(change)
  ).session(session);

  return matchedCount === 1;
};

// "This and all following" ends a series on the last day of a month and starts a new one the next
// day, so a series created since that starts there is the same payment continued.
export const findContinuation = (
  ended: Pick<IRecurringTemplate, '_id' | 'endDate' | 'type'>,
  createdAfter: Date,
  workspaceId: string,
  session: ClientSession
): Promise<IRecurringTemplate | null> =>
  ended.endDate
    ? RecurringTemplate.findOne({
        _id: { $ne: ended._id },
        workspaceId: new Types.ObjectId(workspaceId),
        startDate: new Date(ended.endDate.getTime() + DAY_MS),
        createdAt: { $gt: createdAfter },
      })
        .session(session)
        .lean<IRecurringTemplate>()
        .exec()
    : Promise.resolve(null);

const DAY_MS = 24 * 60 * 60 * 1000;

export const countDistinctUsers = async (): Promise<number> => {
  const userIds = await RecurringTemplate.distinct('userId');

  return userIds.length;
};

export const existsForUser = async (userId: string): Promise<boolean> =>
  !!(await RecurringTemplate.exists({ userId: new Types.ObjectId(userId) }));

export const findUserIdsWithAny = async (userIds: Types.ObjectId[]): Promise<string[]> => {
  const found = await RecurringTemplate.distinct('userId', { userId: { $in: userIds } });

  return found.map(String);
};
