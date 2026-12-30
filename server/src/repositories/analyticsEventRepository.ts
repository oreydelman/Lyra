import { randomBytes } from 'crypto';
import { ClientSession, Types } from 'mongoose';

import AnalyticsEvent, { AnalyticsEventType } from '../models/AnalyticsEvent';

export const insertEvent = async (
  event: AnalyticsEventType,
  userId: string,
  userName: string,
  userAvatar: string,
  subjectId: string | null = null
) => {
  const doc = new AnalyticsEvent({
    event,
    userId: new Types.ObjectId(userId),
    userName,
    userAvatar,
    subjectId,
  });

  return doc.save();
};

export const insertAnonymousEvent = async (
  event: AnalyticsEventType,
  subjectId: string,
  createdAt: Date
) => new AnalyticsEvent({ _id: createIdAt(createdAt), event, subjectId, createdAt }).save();

// A regular id holds the exact second it was made, which would undo the rounding of createdAt.
const createIdAt = (date: Date) => {
  const seconds = Math.floor(date.getTime() / 1000);

  return new Types.ObjectId(seconds.toString(16).padStart(8, '0') + randomBytes(8).toString('hex'));
};

export const countByEvent = async (event: AnalyticsEventType, since?: Date): Promise<number> => {
  const filter: Record<string, unknown> = { event };

  if (since) {
    filter.createdAt = { $gte: since };
  }

  return AnalyticsEvent.countDocuments(filter);
};

export const existsForUser = async (event: AnalyticsEventType, userId: string): Promise<boolean> =>
  !!(await AnalyticsEvent.exists({ event, userId: new Types.ObjectId(userId) }));

export const findUserIdsSince = async (since: Date): Promise<Types.ObjectId[]> =>
  AnalyticsEvent.distinct('userId', { createdAt: { $gte: since }, userId: { $ne: null } });

export interface LatestEventRow {
  _id: Types.ObjectId;
  latestAt: Date;
}

export const findLatestGroupedByUser = async (): Promise<LatestEventRow[]> =>
  AnalyticsEvent.aggregate<LatestEventRow>([
    { $match: { userId: { $ne: null } } },
    { $group: { _id: '$userId', latestAt: { $max: '$createdAt' } } },
  ]);

export interface SubjectCountRow {
  subjectId: string | null;
  events: number;
  userIds: Types.ObjectId[];
}

export const countBySubjectSince = async (
  event: AnalyticsEventType,
  since: Date
): Promise<SubjectCountRow[]> =>
  AnalyticsEvent.aggregate<SubjectCountRow>([
    { $match: { event, createdAt: { $gte: since } } },
    { $group: { _id: '$subjectId', events: { $sum: 1 }, userIds: { $addToSet: '$userId' } } },
    { $project: { _id: 0, subjectId: '$_id', events: 1, userIds: 1 } },
  ]);

export interface RecentActivityRow {
  userName: string;
  userAvatar: string;
  event: AnalyticsEventType;
  subjectId?: string | null;
  createdAt: Date;
}

// Visitor counts have no person behind them, so they would only bury what people did.
const VISITOR_EVENTS: AnalyticsEventType[] = ['year_wrap_public', 'signup_step'];
const BY_PEOPLE = { event: { $nin: VISITOR_EVENTS } };

export const findRecent = async (limit: number): Promise<RecentActivityRow[]> =>
  AnalyticsEvent.find(BY_PEOPLE)
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('userName userAvatar event subjectId createdAt -_id')
    .lean();

export const findRecentBefore = async (
  cursor: Date | undefined,
  limit: number
): Promise<RecentActivityRow[]> => {
  const filter = cursor ? { ...BY_PEOPLE, createdAt: { $lt: cursor } } : BY_PEOPLE;

  return AnalyticsEvent.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('userName userAvatar event subjectId createdAt -_id')
    .lean();
};

// Events written before userId was stored are matched on name AND avatar together, so a
// different user who only shares the display name is left untouched.
export const anonymizeByUser = (
  user: { userId: string; userName: string; userAvatar: string },
  session?: ClientSession
) =>
  AnalyticsEvent.updateMany(
    {
      $or: [
        { userId: new Types.ObjectId(user.userId) },
        { userId: null, userName: user.userName, userAvatar: user.userAvatar },
      ],
    },
    { $set: { userId: null, userName: '', userAvatar: '' } }
  ).session(session ?? null);
