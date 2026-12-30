import { UserRole } from '@lyra/shared';
import { ClientSession, HydratedDocument, Types } from 'mongoose';

import User, { IUser } from '../models/User';

export const findById = async (
  userId: string | Types.ObjectId
): Promise<HydratedDocument<IUser> | null> => User.findById(userId);

export const findByProvider = async (
  provider: string,
  providerId: string
): Promise<HydratedDocument<IUser> | null> =>
  User.findOne({ 'providers.provider': provider, 'providers.providerId': providerId });

export const findByEmail = async (
  email: string
): Promise<HydratedDocument<IUser> | null> => User.findOne({ email });

export const createUser = async (
  data: Partial<IUser>,
  session?: ClientSession
): Promise<IUser> => {
  const user = new User(data);
  return user.save({ session });
};

export const saveUser = async (
  user: HydratedDocument<IUser>,
  session?: ClientSession
): Promise<IUser> => user.save({ session });

export const updateLastLogin = async (userId: string) =>
  User.findByIdAndUpdate(userId, { 'activity.lastLoginAt': new Date() }, { new: true });

export const deleteUserById = (id: string, session?: ClientSession) =>
  User.findByIdAndDelete(id).session(session ?? null);

export const updateActiveWorkspace = (
  userId: string | Types.ObjectId,
  workspaceId: Types.ObjectId | null,
  session?: ClientSession
) =>
  User.updateOne(
    { _id: new Types.ObjectId(userId.toString()) },
    { $set: { activeWorkspaceId: workspaceId } },
    { session }
  );

export const countAll = async (): Promise<number> => User.countDocuments();

export const countCreatedSince = async (since: Date): Promise<number> =>
  User.countDocuments({ createdAt: { $gte: since } });

export interface FirstStepsRow {
  _id: Types.ObjectId;
  email: string;
  consent?: IUser['consent'];
  activity?: IUser['activity'];
}

export const findFirstStepsSince = async (since: Date): Promise<FirstStepsRow[]> =>
  User.find({ createdAt: { $gte: since } })
    .select('email consent.termsAt activity.onboarded')
    .lean<FirstStepsRow[]>();

const activeSinceOrIn = (since: Date, userIds: Types.ObjectId[]) => ({
  $or: [{ 'activity.lastActiveAt': { $gte: since } }, { _id: { $in: userIds } }],
});

export const countActiveSinceOrIn = async (
  since: Date,
  userIds: Types.ObjectId[]
): Promise<number> => User.countDocuments(activeSinceOrIn(since, userIds));

export const countActiveSinceOrInAmong = async (
  candidateIds: Types.ObjectId[],
  since: Date,
  userIds: Types.ObjectId[]
): Promise<number> =>
  User.countDocuments({ _id: { $in: candidateIds }, ...activeSinceOrIn(since, userIds) });

export const countActivated = async (): Promise<number> =>
  User.countDocuments({ 'activity.activatedAt': { $exists: true, $ne: null } });

export interface AdminUserRow {
  _id: Types.ObjectId;
  name: string;
  email: string;
  picture?: string;
  role: UserRole;
  premium?: IUser['premium'];
  consent?: IUser['consent'];
  activity?: IUser['activity'];
  createdAt: Date;
}

export const findAllForAdmin = async (): Promise<AdminUserRow[]> =>
  User.find()
    .sort({ createdAt: -1 })
    .select(
      'name email picture role createdAt premium.isActive consent.analytics activity.lastActiveAt activity.onboarded'
    )
    .lean<AdminUserRow[]>();

export const findRoleById = async (userId: string): Promise<UserRole | null> => {
  const user = await User.findById(userId).select('role').lean<{ role: UserRole }>();

  return user?.role ?? null;
};

export const findIsPremiumById = async (userId: string): Promise<boolean> => {
  const user = await User.findById(userId)
    .select('premium.isActive')
    .lean<Pick<IUser, 'premium'>>();

  return user?.premium?.isActive === true;
};

export const markPremiumGiftSeen = async (userId: string) =>
  User.updateOne(
    { _id: userId, 'seen.premiumGiftAt': null },
    { $set: { 'seen.premiumGiftAt': new Date() } }
  );

export const grantPremium = async (userId: string) =>
  User.updateOne(
    { _id: userId },
    {
      $set: { 'premium.isActive': true, 'premium.grantedAt': new Date() },
      $unset: { 'seen.premiumGiftAt': 1 },
    }
  );

export const revokePremium = async (userId: string) =>
  User.updateOne({ _id: userId }, { $set: { 'premium.isActive': false } });

export const updateRole = async (userId: string, role: UserRole) =>
  User.updateOne({ _id: userId }, { $set: { role } });

export const updatePreferences = async (userId: string, displayCurrency: string) =>
  User.findByIdAndUpdate(userId, { 'preferences.displayCurrency': displayCurrency }, { new: true });

export const markFeedbackSurveySeen = async (userId: string) =>
  User.findByIdAndUpdate(
    userId,
    { 'seen.feedbackSurveyAt': new Date() },
    { new: true }
  );

export const markMonthlyReportSeen = async (userId: string, month: string) =>
  User.findByIdAndUpdate(
    userId,
    { 'seen.monthlyReportMonth': month },
    { new: true }
  );

export const markAnnouncementSeen = async (userId: string, announcementId: string) =>
  User.updateOne({ _id: userId }, { $addToSet: { 'seen.announcementIds': announcementId } });

export const findAnnouncementState = async (userId: string) =>
  User.findById(userId).select('createdAt seen.announcementIds').lean();

export const updateAnalyticsConsent = async (
  userId: string,
  analyticsConsent: 'accepted' | 'rejected'
) =>
  User.findByIdAndUpdate(
    userId,
    { 'consent.analytics': analyticsConsent, 'consent.analyticsUpdatedAt': new Date() },
    { new: true }
  );

export const updateOnboarding = async (userId: string) =>
  User.findByIdAndUpdate(
    userId,
    [
      {
        $set: {
          'activity.onboarded': true,
          'activity.activatedAt': { $ifNull: ['$activity.activatedAt', new Date()] },
        },
      },
    ],
    { new: true }
  );

interface AcceptTermsRepoInput {
  userId: string | Types.ObjectId;
  locale: string;
  ip: string;
  userAgent: string;
  version: string;
}

export const acceptTerms = async ({
  userId,
  locale,
  ip,
  userAgent,
  version,
}: AcceptTermsRepoInput) => {
  const now = new Date();

  return User.findByIdAndUpdate(
    userId,
    {
      'consent.termsAt': now,
      'consent.privacyAt': now,
      'consent.version': version,
      'consent.locale': locale,
      'consent.ip': ip,
      'consent.userAgent': userAgent,
    },
    { new: true }
  );
};

export const findByEmailWithPasswordHash = async (
  email: string
): Promise<HydratedDocument<IUser> | null> => User.findOne({ email }).select('+auth.passwordHash');

export const setPasswordHash = async (userId: string | Types.ObjectId, passwordHash: string, setAt: Date) =>
  User.findByIdAndUpdate(
    userId,
    { $set: { 'auth.passwordHash': passwordHash, 'auth.passwordSetAt': setAt } },
    { new: true }
  );
