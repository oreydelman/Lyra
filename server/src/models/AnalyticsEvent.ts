import mongoose, { Schema, Types } from 'mongoose';

export const ANALYTICS_EVENT_TYPES = [
  'transaction_created',
  'transaction_updated',
  'transaction_deleted',
  'attachment_uploaded',
  'recurring_created',
  'category_created',
  'csv_imported',
  'onboarding_completed',
  'accepted_terms',
  'goal_created',
  'budget_created',
  'account_created',
  'payment_method_created',
  'share_clicked',
  'user_created',
  'user_deleted',
  'data_exported',
  'pwa_installed',
  'workspace_created',
  'invitation_sent',
  'invitation_accepted',
  'investment_purchase_created',
  'investment_purchase_deleted',
  'investments_page_viewed',
  'category_trends_viewed',
  'announcement_opened',
  'announcement_tour_completed',
  'announcement_tour_skipped',
  'import_failed',
  'first_transaction_started',
  'app_crashed',
  'reconcile_started',
  'reconcile_answered_yes',
  'reconcile_answered_no',
  'reconcile_files_uploaded',
  'reconcile_bank_file_uploaded',
  'reconcile_rows_added',
  'reconcile_balancing_added',
  'reconcile_finished',
  'year_wrap_opened',
  'year_wrap_finished',
  'year_wrap_picture_taken',
  'year_wrap_public',
  'signup_step',
] as const;

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export interface IAnalyticsEvent {
  _id: string;
  event: AnalyticsEventType;
  // Lets account deletion anonymize exactly this user's events; older events predate it.
  userId?: Types.ObjectId | null;
  userName: string;
  userAvatar: string;
  // What the event is about when the name alone doesn't say, e.g. which announcement was opened,
  // why an import failed, or the page and cleaned error kind of a crash.
  subjectId?: string | null;
  createdAt: Date;
}

// Class: ANALYTICS (product behavior: feature usage, not a security-relevant "who did what").
// Hence the 365-day TTL on createdAt below, per the privacy policy. Announcement opens and tour
// outcomes are feature usage too, so they live here rather than in an audit collection.
// year_wrap_public counts visitors who have no account to consent with, so it never holds a person:
// only the step in subjectId and the hour in createdAt. signup_step is the same for the sign-up and
// login pages: subjectId is step:source:channel, and createdAt is only the day.
const AnalyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    event: {
      type: String,
      enum: ANALYTICS_EVENT_TYPES,
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    userName: {
      type: String,
      default: '',
    },
    userAvatar: {
      type: String,
      default: '',
    },
    subjectId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'analytics_events',
  }
);

AnalyticsEventSchema.index({ event: 1, createdAt: -1 });
AnalyticsEventSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 365 } // 365 days — matches privacy policy §6
);

export default mongoose.model<IAnalyticsEvent>('AnalyticsEvent', AnalyticsEventSchema);
