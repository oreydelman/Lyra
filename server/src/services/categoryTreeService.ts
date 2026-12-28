import {
  AddSubCategoriesDTO,
  CategoryImpact,
  DeleteCategoryQuery,
  fromCents,
  getParentId,
  isGeneralName,
  listSubsOf,
  MoveCategoryDTO,
  nameOutsideUmbrella,
  ReplaceCategoryDTO,
} from '@lyra/shared';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import mongoose, { ClientSession, Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import { IBudget } from '../models/Budget';
import { ICategory } from '../models/Category';
import * as budgetRepository from '../repositories/budgetRepository';
import * as categoryRepository from '../repositories/categoryRepository';
import * as merchantRuleRepository from '../repositories/merchantRuleRepository';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import { isDuplicateKeyError } from '../utils/mongoErrors';
import * as analyticsService from './analyticsService';
import { invalidateQuickChipsCache } from './transactions/quickChipsService';

dayjs.extend(utc);

export const getImpact = async (id: string, workspaceId: string): Promise<CategoryImpact> => {
  await requireCategory(id, workspaceId);

  const [expenseCount, recurringCount, budgets] = await Promise.all([
    transactionRepository.countByCategoryId(workspaceId, id),
    recurringTemplateRepository.countByCategory(workspaceId, id),
    budgetRepository.findByCategory(workspaceId, id),
  ]);

  return {
    expenseCount,
    recurringCount,
    budgets: budgets.filter(isFromThisMonthOn).map(budget => ({
      year: budget.year,
      month: budget.month + 1,
      limit: fromCents(budget.limit),
    })),
  };
};

export const addSubs = async (
  umbrellaId: string,
  { subs, budgetTo }: AddSubCategoriesDTO,
  userId: string,
  workspaceId: string
) => {
  const umbrella = await requireCategory(umbrellaId, workspaceId);
  const siblings = listSubsOf(await categoryRepository.findMany(workspaceId), umbrellaId);

  assertCanHoldSubs(umbrella);
  subs.forEach(({ name }, index) => {
    const others = [...siblings, ...subs.filter((_, otherIndex) => otherIndex !== index)];

    assertNameFitsUmbrella(name, others);
  });
  await assertBudgetHasReceiver(umbrellaId, budgetTo !== undefined, workspaceId);

  const created = await runAtomically(async session => {
    const inserted = await categoryRepository.insertMany(
      subs.map(({ name, icon }) => ({
        name,
        icon: icon ?? umbrella.icon,
        color: umbrella.color,
        type: 'Expense' as const,
        userId: new Types.ObjectId(userId),
        workspaceId: new Types.ObjectId(workspaceId),
        parentId: new Types.ObjectId(umbrellaId),
      })),
      session
    );

    if (budgetTo !== undefined) {
      await mergeBudgets(workspaceId, {
        fromId: umbrellaId,
        toId: inserted[budgetTo]._id.toString(),
        isIncluded: isFromThisMonthOn,
        session,
      });
    }

    return inserted;
  });

  void analyticsService
    .track(userId, 'category_created')
    .catch(err => console.error('Failed to track category_created:', err));

  return created;
};

export const move = async (
  id: string,
  { parentId, takesUmbrellaBudget }: MoveCategoryDTO,
  workspaceId: string
) => {
  const category = await requireCategory(id, workspaceId);

  if (parentId === null) {
    await takeOutOfUmbrella(category, workspaceId);
  } else if (getParentId(category) !== parentId) {
    await putUnderUmbrella(category, parentId, takesUmbrellaBudget === true, workspaceId);
  }

  return requireCategory(id, workspaceId);
};

const putUnderUmbrella = async (
  category: ICategory,
  umbrellaId: string,
  takesUmbrellaBudget: boolean,
  workspaceId: string
) => {
  const id = category._id.toString();
  const umbrella = await requireCategory(umbrellaId, workspaceId);
  const categories = await categoryRepository.findMany(workspaceId);

  if (id === umbrellaId || category.type !== 'Expense') {
    throw ApiError.badRequest('CATEGORY_CANNOT_BE_SUB');
  }

  if (listSubsOf(categories, id).length > 0) {
    throw ApiError.badRequest('UMBRELLA_CANNOT_BE_SUB');
  }

  assertCanHoldSubs(umbrella);
  assertNameFitsUmbrella(category.name, listSubsOf(categories, umbrellaId));
  await assertBudgetHasReceiver(umbrellaId, takesUmbrellaBudget, workspaceId);

  await runAtomically(async session => {
    await categoryRepository.setParent(id, umbrellaId, workspaceId, session);

    if (takesUmbrellaBudget) {
      await mergeBudgets(workspaceId, {
        fromId: umbrellaId,
        toId: id,
        isIncluded: isFromThisMonthOn,
        session,
      });
    }
  });
};

const takeOutOfUmbrella = async (sub: ICategory, workspaceId: string) => {
  const umbrellaId = getParentId(sub);

  if (!umbrellaId) {
    return;
  }

  const umbrella = await categoryRepository.findById(umbrellaId, workspaceId);

  await runAtomically(session => freeSub(sub, umbrella?.name ?? '', workspaceId, session));
};

export const deleteSub = async (
  sub: ICategory,
  { moveTo }: Partial<DeleteCategoryQuery>,
  workspaceId: string
) => {
  const id = sub._id.toString();
  const umbrellaId = getParentId(sub)!;

  if (moveTo !== umbrellaId && (await holdsAnything(id, workspaceId))) {
    throw ApiError.badRequest('CATEGORY_HAS_TRANSACTIONS');
  }

  await runAtomically(async session => {
    await moveEverything(id, umbrellaId, workspaceId, session);
    await mergePastBudgets(id, umbrellaId, workspaceId, session);
    await budgetRepository.deleteMany(budgetsOf(id, workspaceId), session);
    await categoryRepository.remove(id, workspaceId, session);
  });
  invalidateQuickChipsCache(workspaceId);
};

export const deleteUmbrella = async (
  umbrella: ICategory,
  { moveTo, freeSubs }: Partial<DeleteCategoryQuery>,
  workspaceId: string
) => {
  const id = umbrella._id.toString();

  if (!freeSubs) {
    throw ApiError.badRequest('CATEGORY_HAS_SUBS');
  }

  if (!moveTo && (await holdsAnything(id, workspaceId))) {
    throw ApiError.badRequest('CATEGORY_NEEDS_DESTINATION');
  }

  if (moveTo) {
    await assertCanReceive(moveTo, umbrella, workspaceId);
  }

  const subs = listSubsOf(await categoryRepository.findMany(workspaceId), id);

  await runAtomically(async session => {
    if (moveTo) {
      await moveEverything(id, moveTo, workspaceId, session);
      await mergeBudgets(workspaceId, { fromId: id, toId: moveTo, isIncluded: () => true, session });
    }

    await budgetRepository.deleteMany(budgetsOf(id, workspaceId), session);
    // The umbrella leaves first, so its own name is free for a sub that carries the same one.
    await categoryRepository.remove(id, workspaceId, session);

    for (const sub of subs) {
      await freeSub(sub, umbrella.name, workspaceId, session);
    }
  });
  invalidateQuickChipsCache(workspaceId);
};

export const deleteRegular = async (
  category: ICategory,
  { moveTo }: Partial<DeleteCategoryQuery>,
  workspaceId: string
) => {
  const id = category._id.toString();

  if (!moveTo && (await holdsAnything(id, workspaceId))) {
    throw ApiError.badRequest('CATEGORY_HAS_TRANSACTIONS');
  }

  if (moveTo) {
    await assertCanReceive(moveTo, category, workspaceId);
  }

  await runAtomically(async session => {
    if (moveTo) {
      await moveEverything(id, moveTo, workspaceId, session);
      await mergePastBudgets(id, moveTo, workspaceId, session);
    }

    await budgetRepository.deleteMany(budgetsOf(id, workspaceId), session);
    await categoryRepository.remove(id, workspaceId, session);
  });
  invalidateQuickChipsCache(workspaceId);
};

export const replaceRegular = async (
  category: ICategory,
  { name, icon, color }: ReplaceCategoryDTO,
  userId: string,
  workspaceId: string
) => {
  const id = category._id.toString();

  if (category.parentId) {
    throw ApiError.badRequest('SUB_CANNOT_BE_REPLACED');
  }

  if (await categoryRepository.hasSubs(id, workspaceId)) {
    throw ApiError.badRequest('CATEGORY_HAS_SUBS');
  }

  const replacement = await runAtomically(async session => {
    const [created] = await categoryRepository.insertMany(
      [
        {
          name,
          icon: icon ?? category.icon,
          color: color ?? category.color,
          type: category.type,
          userId: new Types.ObjectId(userId),
          workspaceId: new Types.ObjectId(workspaceId),
        },
      ],
      session
    );
    const newId = created._id.toString();

    await moveEverything(id, newId, workspaceId, session);
    await mergeBudgets(workspaceId, { fromId: id, toId: newId, isIncluded: () => true, session });
    await categoryRepository.remove(id, workspaceId, session);

    return created;
  });
  invalidateQuickChipsCache(workspaceId);

  return replacement;
};

const freeSub = async (
  sub: ICategory,
  umbrellaName: string,
  workspaceId: string,
  session: ClientSession
) => {
  const regularNames = await categoryRepository.findRegularNames(workspaceId, sub.type, session);

  await categoryRepository.leaveUmbrella(
    sub._id.toString(),
    nameOutsideUmbrella(sub.name, umbrellaName, regularNames),
    workspaceId,
    session
  );
};

export const assertTypeCanChange = async (
  category: ICategory,
  newType: ICategory['type'],
  workspaceId: string
) => {
  if (newType === category.type) {
    return;
  }

  if (category.parentId || (await categoryRepository.hasSubs(String(category._id), workspaceId))) {
    throw ApiError.badRequest('CATEGORY_TYPE_LOCKED');
  }
};

export const assertNameCanChange = async (
  category: ICategory,
  newName: string,
  workspaceId: string
) => {
  const umbrellaId = getParentId(category);

  if (!umbrellaId || newName === category.name) {
    return;
  }

  const siblings = listSubsOf(await categoryRepository.findMany(workspaceId), umbrellaId).filter(
    sub => String(sub._id) !== String(category._id)
  );

  assertNameFitsUmbrella(newName, siblings);
};

// Only its subs hold budgets, so an umbrella's total can never disagree with them.
export const assertCanHoldBudget = async (categoryId: string, workspaceId: string) => {
  if (await categoryRepository.hasSubs(categoryId, workspaceId)) {
    throw ApiError.badRequest('UMBRELLA_BUDGET_IS_A_SUM');
  }
};

const requireCategory = async (id: string, workspaceId: string): Promise<ICategory> => {
  const category = Types.ObjectId.isValid(id)
    ? await categoryRepository.findById(id, workspaceId)
    : null;

  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  return category.toObject() as ICategory;
};

const assertCanHoldSubs = (category: ICategory) => {
  if (category.type !== 'Expense') {
    throw ApiError.badRequest('ONLY_EXPENSES_HAVE_SUBS');
  }

  if (category.parentId) {
    throw ApiError.badRequest('SUB_CANNOT_HOLD_SUBS');
  }
};

const assertNameFitsUmbrella = (name: string, siblings: { name: string }[]) => {
  if (isGeneralName(name)) {
    throw ApiError.badRequest('CATEGORY_NAME_RESERVED');
  }

  if (siblings.some(sibling => sibling.name === name)) {
    throw ApiError.conflict('CATEGORY_NAME_TAKEN');
  }
};

const assertBudgetHasReceiver = async (
  umbrellaId: string,
  hasReceiver: boolean,
  workspaceId: string
) => {
  if (hasReceiver) {
    return;
  }

  const budgets = await budgetRepository.findByCategory(workspaceId, umbrellaId);

  if (budgets.some(isFromThisMonthOn)) {
    throw ApiError.badRequest('UMBRELLA_BUDGET_NEEDS_SUB');
  }
};

const assertCanReceive = async (
  destinationId: string,
  deleted: ICategory,
  workspaceId: string
) => {
  const destination = await categoryRepository.findById(destinationId, workspaceId);

  if (
    !destination ||
    destination.type !== deleted.type ||
    destinationId === deleted._id.toString()
  ) {
    throw ApiError.badRequest('INVALID_DESTINATION');
  }
};

const holdsAnything = async (id: string, workspaceId: string) => {
  const { expenseCount, recurringCount } = await getImpact(id, workspaceId);

  return expenseCount + recurringCount > 0;
};

const moveEverything = async (
  fromId: string,
  toId: string,
  workspaceId: string,
  session: ClientSession
) => {
  await transactionRepository.reassignCategory(workspaceId, fromId, toId, session);
  await recurringTemplateRepository.reassignCategory(workspaceId, fromId, toId, session);
  await merchantRuleRepository.reassignCategory(fromId, toId, session);
};

interface BudgetMerge {
  fromId: string;
  toId: string;
  isIncluded: (budget: IBudget) => boolean;
  session: ClientSession;
}

// Where both have a budget for the same month the two add up, so no month loses money.
const mergeBudgets = async (
  workspaceId: string,
  { fromId, toId, isIncluded, session }: BudgetMerge
) => {
  const moving = (await budgetRepository.findByCategory(workspaceId, fromId, session)).filter(
    isIncluded
  );
  const receiving = await budgetRepository.findByCategory(workspaceId, toId, session);
  const receivingByMonth = new Map(receiving.map(budget => [monthIndexOf(budget), budget]));

  for (const budget of moving) {
    const existing = receivingByMonth.get(monthIndexOf(budget));

    if (existing) {
      await budgetRepository.setLimit(existing._id, existing.limit + budget.limit, session);
      await budgetRepository.removeByIds([budget._id], session);
    } else {
      await budgetRepository.setCategory(budget._id, toId, session);
    }
  }
};

// Past months keep their totals. From this month on, the budget goes with the deleted category.
const mergePastBudgets = (
  fromId: string,
  toId: string,
  workspaceId: string,
  session: ClientSession
) =>
  mergeBudgets(workspaceId, {
    fromId,
    toId,
    isIncluded: budget => !isFromThisMonthOn(budget),
    session,
  });

const monthIndexOf = ({ year, month }: Pick<IBudget, 'year' | 'month'>) => year * 12 + month;

const isFromThisMonthOn = (budget: IBudget) => {
  // Matches the +3h shift used across the dashboard, so "this month" agrees with the screens.
  const now = dayjs.utc().add(3, 'hours');

  return monthIndexOf(budget) >= monthIndexOf({ year: now.year(), month: now.month() });
};

const budgetsOf = (categoryId: string, workspaceId: string) => ({
  workspaceId: new Types.ObjectId(workspaceId),
  categoryId: new Types.ObjectId(categoryId),
});

// Everything or nothing: an expense left pointing at a deleted category would vanish from the totals.
const runAtomically = async <Result>(work: (session: ClientSession) => Promise<Result>) => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(() => work(session));
  } catch (err) {
    throw isDuplicateKeyError(err) ? ApiError.conflict('CATEGORY_NAME_TAKEN') : err;
  } finally {
    await session.endSession();
  }
};
