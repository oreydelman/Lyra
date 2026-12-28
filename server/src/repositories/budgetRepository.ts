import { ClientSession, Types } from 'mongoose';

import Budget, { IBudget } from '../models/Budget';

interface BudgetFilter {
  year?: number;
  month?: number;
}

export const findMany = async (workspaceId: string, filter: BudgetFilter) => {
  const query: Record<string, unknown> = { workspaceId: new Types.ObjectId(workspaceId) };

  if (filter.year !== undefined) {
    query.year = filter.year;
  }

  if (filter.month !== undefined) {
    query.month = filter.month;
  }

  return Budget.find(query).sort({ year: -1, month: -1, createdAt: -1 }).lean<IBudget[]>().exec();
};

export const findInYearRange = async (workspaceId: string, fromYear: number, toYear: number) =>
  Budget.find({
    workspaceId: new Types.ObjectId(workspaceId),
    year: { $gte: fromYear, $lte: toYear },
  })
    .lean<IBudget[]>()
    .exec();

export const findById = async (id: string, workspaceId: string) =>
  Budget.findOne({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .lean<IBudget>()
    .exec();

export const findByMonthYearCategory = async (
  workspaceId: string,
  categoryId: string,
  year: number,
  month: number
) =>
  Budget.findOne({
    workspaceId: new Types.ObjectId(workspaceId),
    categoryId: new Types.ObjectId(categoryId),
    year,
    month,
  })
    .lean<IBudget>()
    .exec();

export const insert = async (data: Omit<IBudget, '_id'>) => {
  const budget = new Budget(data);

  return budget.save();
};

export const insertMany = (budgets: Omit<IBudget, '_id'>[]) => Budget.insertMany(budgets);

interface BudgetMonthsUpsert {
  workspaceId: string;
  userId: string;
  categoryId: string;
  year: number;
  months: number[];
  limit: number;
}

export const upsertForMonths = async ({
  workspaceId,
  userId,
  categoryId,
  year,
  months,
  limit,
}: BudgetMonthsUpsert) => {
  const workspaceObjectId = new Types.ObjectId(workspaceId);
  const categoryObjectId = new Types.ObjectId(categoryId);

  await Budget.bulkWrite(
    months.map(month => ({
      updateOne: {
        filter: { workspaceId: workspaceObjectId, categoryId: categoryObjectId, year, month },
        update: { $set: { limit }, $setOnInsert: { userId: new Types.ObjectId(userId) } },
        upsert: true,
      },
    }))
  );

  return Budget.find({
    workspaceId: workspaceObjectId,
    categoryId: categoryObjectId,
    year,
    month: { $in: months },
  })
    .sort({ month: 1 })
    .lean<IBudget[]>()
    .exec();
};

export const findByCategory = (workspaceId: string, categoryId: string, session?: ClientSession) =>
  Budget.find({
    workspaceId: new Types.ObjectId(workspaceId),
    categoryId: new Types.ObjectId(categoryId),
  })
    .sort({ year: 1, month: 1 })
    .session(session ?? null)
    .lean<IBudget[]>()
    .exec();

export const setLimit = (id: string, limit: number, session: ClientSession) =>
  Budget.updateOne({ _id: id }, { $set: { limit } }).session(session);

export const setCategory = (id: string, categoryId: string, session: ClientSession) =>
  Budget.updateOne({ _id: id }, { $set: { categoryId: new Types.ObjectId(categoryId) } }).session(
    session
  );

export const removeByIds = (ids: string[], session: ClientSession) =>
  Budget.deleteMany({ _id: { $in: ids } }).session(session);

export const updateById =async (id: string, data: Partial<IBudget>, workspaceId: string) =>
  Budget.findOneAndUpdate(
    { _id: id, workspaceId: new Types.ObjectId(workspaceId) },
    data,
    { new: true, runValidators: true }
  )
    .lean<IBudget>()
    .exec();

export const remove = async (id: string, workspaceId: string) =>
  Budget.findOneAndDelete({ _id: id, workspaceId: new Types.ObjectId(workspaceId) })
    .lean<IBudget>()
    .exec();

export const deleteMany = (filter: object, session?: ClientSession) =>
  Budget.deleteMany(filter).session(session ?? null);

export const findAllByWorkspace = async (workspaceId: string) =>
  Budget.find({ workspaceId: new Types.ObjectId(workspaceId) }).lean<IBudget[]>().exec();

export const countByUser = async (userId: string): Promise<number> =>
  Budget.countDocuments({ userId: new Types.ObjectId(userId) });
