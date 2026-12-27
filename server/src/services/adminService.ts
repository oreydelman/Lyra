import { USER_ROLES, UserRole } from '@lyra/shared';
import { isValidObjectId, Types } from 'mongoose';

import { ApiError } from '../errors/ApiError';
import { ANALYTICS_EVENT_TYPES, AnalyticsEventType } from '../models/AnalyticsEvent';
import { AnalyticsConsent, IUser } from '../models/User';
import * as analyticsEventRepository from '../repositories/analyticsEventRepository';
import { RecentActivityRow } from '../repositories/analyticsEventRepository';
import * as budgetRepository from '../repositories/budgetRepository';
import * as categoryRepository from '../repositories/categoryRepository';
import * as goalRepository from '../repositories/goalRepository';
import * as investmentPurchaseRepository from '../repositories/investmentPurchaseRepository';
import * as recurringTemplateRepository from '../repositories/recurringTemplateRepository';
import * as transactionRepository from '../repositories/transactionRepository';
import * as userActivityRepository from '../repositories/userActivityRepository';
import * as userRepository from '../repositories/userRepository';
import * as workspaceMemberRepository from '../repositories/workspaceMemberRepository';
import { isExcludedEmail } from '../utils/excludedEmails';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface KpiOverview {
  dau: number;
  totalUsers: number;
  activeLast7d: number;
}

export const getKpiOverview = async (): Promise<KpiOverview> => {
  const now = Date.now();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const since7d = new Date(now - 7 * DAY_MS);

  const [dau, activeUserIds, totalUsers] = await Promise.all([
    userActivityRepository.countDistinctUsersSince(startOfToday),
    userActivityRepository.findDistinctActiveUserIdsSince(since7d),
    userRepository.countAll(),
  ]);

  return {
    dau,
    totalUsers,
    activeLast7d: activeUserIds.length,
  };
};

export interface LoginEventDto {
  userId: string;
  username: string;
  occurredAt: Date;
  picture?: string;
}

export const getLoginEvents = async (days: number): Promise<LoginEventDto[]> => {
  const since = new Date(Date.now() - days * DAY_MS);

  const events = await userActivityRepository.findLoginEventsWithPictureSince(since);

  return events.map(e => ({
    userId: e.userId.toString(),
    username: e.userName,
    occurredAt: e.occurredAt,
    picture: e.picture,
  }));
};

export interface AnalyticsOverview {
  totalUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  dau: number;
  wau: number;
  mau: number;
  monthlyActiveWithTransactions: number;
  activatedUsers: number;
  activationRate: number;
  usersWithTransactions: number;
  usersWithRecurring: number;
  usersWithImports: number;
  usersWithCustomCategories: number;
  eventCounts: Record<AnalyticsEventType, number>;
}

export interface RecentActivityPage {
  items: RecentActivityRow[];
  nextCursor: string | null;
}

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: UserRole;
  isPremium: boolean;
  analyticsConsent: AnalyticsConsent;
  createdAt: Date;
  totalTransactions: number;
  lastActiveAt?: Date;
  hasCompletedOnboarding: boolean;
}

export const getAllUsers = async (): Promise<AdminUserDto[]> => {
  const [users, countsByUser, latestEvents] = await Promise.all([
    userRepository.findAllForAdmin(),
    transactionRepository.countGroupedByUser(),
    analyticsEventRepository.findLatestGroupedByUser(),
  ]);

  const countByUserId = new Map(countsByUser.map(c => [c.userId, c.count]));
  const latestEventByUserId = new Map(latestEvents.map(e => [e._id.toString(), e.latestAt]));

  return users.map(u => ({
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    picture: u.picture,
    role: u.role,
    isPremium: u.premium?.isActive === true,
    analyticsConsent: u.consent?.analytics ?? 'pending',
    createdAt: u.createdAt,
    totalTransactions: countByUserId.get(u._id.toString()) ?? 0,
    lastActiveAt: getConsentedLastActiveAt(u, latestEventByUserId.get(u._id.toString())),
    hasCompletedOnboarding: u.activity?.onboarded === true,
  }));
};

// Last activity is usage tracking, so it is only revealed to users who accepted analytics.
const getConsentedLastActiveAt = (user: userRepository.AdminUserRow, latestEventAt?: Date) =>
  user.consent?.analytics === 'accepted'
    ? latestOf(user.activity?.lastActiveAt, latestEventAt)
    : undefined;

const latestOf = (first?: Date, second?: Date): Date | undefined => {
  if (!first || !second) {
    return first ?? second;
  }

  return first > second ? first : second;
};

export interface AdminUserSummaryDto {
  transactions: number;
  recurring: number;
  budgets: number;
  goals: number;
  investments: number;
  households: number;
  storageBytes: number;
}

export const getUserSummary = async (targetId: string): Promise<AdminUserSummaryDto> => {
  if (!isValidObjectId(targetId)) {
    throw ApiError.badRequest('Invalid user id');
  }

  const target = await userRepository.findById(targetId);

  if (!target) {
    throw ApiError.notFound('User not found');
  }

  const [transactions, recurring, budgets, goals, investments, households, storageBytes] =
    await Promise.all([
      transactionRepository.countByUser(targetId),
      recurringTemplateRepository.countByUser(targetId),
      budgetRepository.countByUser(targetId),
      goalRepository.countByUser(targetId),
      investmentPurchaseRepository.countByUser(targetId),
      workspaceMemberRepository.countSharedByUser(targetId),
      transactionRepository.sumAttachmentBytesByUploader(targetId),
    ]);

  return { transactions, recurring, budgets, goals, investments, households, storageBytes };
};

export interface ChangeUserRoleResult {
  id: string;
  role: UserRole;
}

export const changeUserRole = async (
  actorId: string,
  targetId: string,
  role: UserRole
): Promise<ChangeUserRoleResult> => {
  if (!isValidObjectId(targetId)) {
    throw ApiError.badRequest('Invalid user id');
  }

  if (actorId === targetId) {
    throw ApiError.forbidden('You cannot change your own role');
  }

  const [actor, target] = await Promise.all([
    userRepository.findById(actorId),
    userRepository.findById(targetId),
  ]);

  if (!target) {
    throw ApiError.notFound('User not found');
  }

  if (target.role === role) {
    return { id: targetId, role };
  }

  // Audit goes first: if the role write then fails we get a spurious event,
  // which beats a privilege change nobody can trace.
  const eventType = role === USER_ROLES.ADMIN ? 'ADMIN_ROLE_GRANTED' : 'ADMIN_ROLE_REVOKED';
  await userActivityRepository.createEvent(actorId, actor?.name ?? '', eventType, targetId);
  await userRepository.updateRole(targetId, role);

  return { id: targetId, role };
};

export interface ChangeUserPremiumResult {
  id: string;
  isPremium: boolean;
}

export const changeUserPremium = async (
  actorId: string,
  targetId: string,
  isPremium: boolean
): Promise<ChangeUserPremiumResult> => {
  if (!isValidObjectId(targetId)) {
    throw ApiError.badRequest('Invalid user id');
  }

  const [actor, target] = await Promise.all([
    userRepository.findById(actorId),
    userRepository.findById(targetId),
  ]);

  if (!target) {
    throw ApiError.notFound('User not found');
  }

  if ((target.premium?.isActive === true) === isPremium) {
    return { id: targetId, isPremium };
  }

  const eventType = isPremium ? 'PREMIUM_GRANTED' : 'PREMIUM_REVOKED';
  await userActivityRepository.createEvent(actorId, actor?.name ?? '', eventType, targetId);
  const applyPremium = isPremium ? userRepository.grantPremium : userRepository.revokePremium;
  await applyPremium(targetId);

  return { id: targetId, isPremium };
};

export const getRecentActivity = async (
  cursor: string | undefined,
  limit: number
): Promise<RecentActivityPage> => {
  const cursorDate = cursor ? new Date(cursor) : undefined;
  const items = await analyticsEventRepository.findRecentBefore(cursorDate, limit);

  const nextCursor =
    items.length === limit ? items[items.length - 1].createdAt.toISOString() : null;

  return { items, nextCursor };
};

export const getAnalytics = async (): Promise<AnalyticsOverview> => {
  const now = Date.now();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const since24h = new Date(now - DAY_MS);
  const since7d = new Date(now - 7 * DAY_MS);
  const since30d = new Date(now - 30 * DAY_MS);

  const [
    totalUsers,
    newUsersToday,
    newUsersThisWeek,
    newUsersThisMonth,
    dau,
    wau,
    mau,
    activatedUsers,
    userIdsWithTransactions,
    usersWithRecurring,
    usersWithImports,
    usersWithCustomCategories,
    ...eventCountValues
  ] = await Promise.all([
    userRepository.countAll(),
    userRepository.countCreatedSince(startOfToday),
    userRepository.countCreatedSince(since7d),
    userRepository.countCreatedSince(since30d),
    countActiveUsersSince(since24h),
    countActiveUsersSince(since7d),
    countActiveUsersSince(since30d),
    userRepository.countActivated(),
    transactionRepository.findDistinctUserIds(),
    recurringTemplateRepository.countDistinctUsers(),
    transactionRepository.countDistinctImporters(),
    categoryRepository.countDistinctCustomCategoryCreators(),
    ...ANALYTICS_EVENT_TYPES.map(event => analyticsEventRepository.countByEvent(event)),
  ]);

  const eventCounts = Object.fromEntries(
    ANALYTICS_EVENT_TYPES.map((event, i) => [event, eventCountValues[i]])
  ) as Record<AnalyticsEventType, number>;

  const monthlyActiveWithTransactions = await countActiveUsersAmong(
    userIdsWithTransactions,
    since30d
  );

  const activationRate = totalUsers > 0 ? Math.round((activatedUsers / totalUsers) * 100) / 100 : 0;

  return {
    totalUsers,
    newUsersToday,
    newUsersThisWeek,
    newUsersThisMonth,
    dau,
    wau,
    mau,
    monthlyActiveWithTransactions,
    activatedUsers,
    activationRate,
    usersWithTransactions: userIdsWithTransactions.length,
    usersWithRecurring,
    usersWithImports,
    usersWithCustomCategories,
    eventCounts,
  };
};

// Only adding a transaction writes activity.lastActiveAt, and it does so without analytics consent.
// Every other action leaves just an event, so being active means having either one.
const countActiveUsersSince = async (since: Date): Promise<number> => {
  const userIdsWithEvents = await analyticsEventRepository.findUserIdsSince(since);

  return userRepository.countActiveSinceOrIn(since, userIdsWithEvents);
};

const countActiveUsersAmong = async (candidateIds: Types.ObjectId[], since: Date) => {
  const userIdsWithEvents = await analyticsEventRepository.findUserIdsSince(since);

  return userRepository.countActiveSinceOrInAmong(candidateIds, since, userIdsWithEvents);
};

export const recordLoginEvent = async (user: { id: string; email: string; name: string }) => {
  if (isExcludedEmail(user.email)) {
    return;
  }

  try {
    await userActivityRepository.createLoginEvent(user.id, user.name);
  } catch (err) {
    console.error('Failed to record login admin activity:', err);
  }
};

// Audit-class event. Intentionally BLOCKING (no try/catch) and intentionally
// NOT filtered by isExcludedEmail — admin actions on real prod data must
// always be auditable, even for excluded accounts.
export const recordDbBackupExport = async (userId: string) => {
  const user = await userRepository.findById(userId);
  await userActivityRepository.createEvent(userId, user?.name ?? '', 'DB_BACKUP_EXPORTED');
};
