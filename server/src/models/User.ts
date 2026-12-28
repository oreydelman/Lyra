import { USER_ROLES, UserRole } from '@lyra/shared';
import mongoose, { Schema, Types } from 'mongoose';

import { toUserResponse } from './toUserResponse';

interface Provider {
  provider: string;
  providerId: string;
}

export type AnalyticsConsent = 'pending' | 'accepted' | 'rejected';

export interface IUser {
  _id: string;
  email: string;
  name: string;
  picture?: string;
  role: UserRole;
  providers: Provider[];
  // Email and password sign-in. The hash is never selected unless a query asks for it.
  auth?: {
    passwordHash?: string;
    passwordSetAt?: Date;
  };
  premium?: {
    isActive?: boolean;
    grantedAt?: Date;
  };
  consent?: {
    termsAt?: Date;
    privacyAt?: Date;
    version?: string;
    locale?: string;
    ip?: string;
    userAgent?: string;
    analytics?: AnalyticsConsent;
    analyticsUpdatedAt?: Date;
  };
  preferences?: {
    displayCurrency?: string;
  };
  activity?: {
    lastLoginAt?: Date;
    lastActiveAt?: Date;
    activatedAt?: Date;
    onboarded?: boolean;
  };
  seen?: {
    premiumGiftAt?: Date;
    feedbackSurveyAt?: Date;
    monthlyReportMonth?: string;
    announcementIds?: string[];
  };
  activeWorkspaceId?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const ProviderSchema = new Schema<Provider>(
  {
    provider: { type: String, required: true },
    providerId: { type: String, required: true },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    picture: String,
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.USER,
      required: true,
    },
    providers: { type: [ProviderSchema], default: [] },
    auth: {
      passwordHash: { type: String, select: false },
      passwordSetAt: { type: Date },
    },
    // Fields are grouped by subject. Only values the code relies on have defaults.
    premium: {
      isActive: { type: Boolean },
      grantedAt: { type: Date },
    },
    consent: {
      termsAt: { type: Date },
      privacyAt: { type: Date },
      version: { type: String },
      locale: { type: String },
      ip: { type: String },
      userAgent: { type: String },
      analytics: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
      analyticsUpdatedAt: { type: Date },
    },
    preferences: {
      displayCurrency: { type: String, default: 'ILS' },
    },
    activity: {
      lastLoginAt: { type: Date },
      lastActiveAt: { type: Date },
      activatedAt: { type: Date },
      onboarded: { type: Boolean, default: false },
    },
    // What this user was already shown, so it isn't shown twice. New "has seen it" flags go here.
    // No defaults: a missing field means not seen yet.
    seen: {
      premiumGiftAt: { type: Date },
      feedbackSurveyAt: { type: Date },
      monthlyReportMonth: { type: String },
      announcementIds: { type: [String], default: undefined },
    },
    activeWorkspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace' },
  },
  { timestamps: true, toJSON: { transform: toUserResponse } }
);

UserSchema.index(
  { 'providers.provider': 1, 'providers.providerId': 1 },
  { unique: true, sparse: true }
);

UserSchema.index({ 'activity.lastActiveAt': -1 });

export default mongoose.model<IUser>('User', UserSchema);
