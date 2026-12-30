import {
  PublicWrapStep,
  SignupChannel,
  SignupSource,
  SignupStep,
  UserRole,
  YearWrapEntry,
  YearWrapStep,
} from '@lyra/shared';

export type AnalyticsEventType =
  | 'transaction_created'
  | 'transaction_updated'
  | 'transaction_deleted'
  | 'attachment_uploaded'
  | 'recurring_created'
  | 'category_created'
  | 'csv_imported'
  | 'onboarding_completed'
  | 'accepted_terms'
  | 'goal_created'
  | 'budget_created'
  | 'account_created'
  | 'payment_method_created'
  | 'share_clicked'
  | 'user_created'
  | 'user_deleted'
  | 'pwa_installed'
  | 'workspace_created'
  | 'invitation_sent'
  | 'invitation_accepted'
  | 'invitation_declined'
  | 'invitation_revoked'
  | 'workspace_left'
  | 'workspace_deleted'
  | 'member_removed'
  | 'workspace_switched'
  | 'announcement_opened'
  | 'announcement_tour_completed'
  | 'announcement_tour_skipped'
  | 'import_failed'
  | 'first_transaction_started'
  | 'app_crashed'
  | 'reconcile_started'
  | 'reconcile_answered_yes'
  | 'reconcile_answered_no'
  | 'reconcile_files_uploaded'
  | 'reconcile_bank_file_uploaded'
  | 'reconcile_rows_added'
  | 'reconcile_balancing_added'
  | 'reconcile_finished'
  | 'year_wrap_opened'
  | 'year_wrap_finished'
  | 'year_wrap_picture_taken';

export type ShareMethod = 'whatsapp' | 'telegram' | 'copy_link';

export interface RecentActivityDto {
  userName: string;
  userAvatar: string;
  event: AnalyticsEventType;
  subjectId?: string | null;
  createdAt: string;
}

export interface RecentActivityPageDto {
  items: RecentActivityDto[];
  nextCursor: string | null;
}

export interface AdminUserDto {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: UserRole;
  isPremium: boolean;
  analyticsConsent: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  totalTransactions: number;
  lastActiveAt?: string;
  hasCompletedOnboarding: boolean;
}

export interface AdminUserSummaryDto {
  transactions: number;
  recurring: number;
  budgets: number;
  goals: number;
  investments: number;
  households: number;
  storageBytes: number;
}

export interface AnalyticsOverviewDto {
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

export interface RetentionCohortDto {
  weekStart: string;
  weekEnd: string;
  signups: number;
  d1Rate: number | null;
  d7Rate: number | null;
  activatedRate: number | null;
  activationDepthRate: number | null;
}

export interface RetentionTotalsDto {
  totalUsers: number;
  d1Rate: number | null;
  d7Rate: number | null;
  activatedRate: number | null;
  activationDepthRate: number | null;
  pendingD7Count: number;
}

export interface RetentionReportDto {
  totals: RetentionTotalsDto;
  cohorts: RetentionCohortDto[];
}

export interface AdminSnapshotKpisDto {
  totalUsers: number;
  activeToday: number;
  activeThisWeek: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  activatedUsers: number;
  activationRate: number;
}

export interface AdminSnapshotFunnelDto {
  signedUp: number;
  onboarded: number;
  firstTx: number;
  recurringSet: number;
}

export interface AdminSnapshotFeatureAdoptionDto {
  transactions: number;
  recurring: number;
  csvImport: number;
  customCategories: number;
}

export interface AdminSnapshotDto {
  generatedAt: string;
  kpis: AdminSnapshotKpisDto;
  retention: RetentionReportDto;
  funnel: AdminSnapshotFunnelDto;
  featureAdoption: AdminSnapshotFeatureAdoptionDto;
}

export interface FailureCountDto {
  key: string;
  events: number;
  people: number;
}

export interface FirstTransactionDropOffDto {
  events: number;
  startedPeople: number;
  neverSavedPeople: number;
}

export interface FailureReportDto {
  days: number;
  importFailures: FailureCountDto[];
  firstTransaction: FirstTransactionDropOffDto;
  crashes: FailureCountDto[];
}

export interface YearWrapStepCountDto {
  step: YearWrapStep;
  entry: YearWrapEntry;
  events: number;
  people: number;
}

export interface PublicWrapStepCountDto {
  step: PublicWrapStep;
  events: number;
}

export interface YearWrapReportDto {
  days: number;
  inApp: YearWrapStepCountDto[];
  publicPage: PublicWrapStepCountDto[];
}

export const NEW_ACCOUNT_STEPS = [
  'created',
  'acceptedTerms',
  'onboarded',
  'savedFirstEntry',
] as const;
export type NewAccountStep = (typeof NEW_ACCOUNT_STEPS)[number];

export interface SignupReportDto {
  days: number;
  steps: { step: SignupStep; events: number }[];
  sources: { source: SignupSource; signedUp: number }[];
  channels: { channel: SignupChannel; signedUp: number }[];
  newAccounts: Record<NewAccountStep, number>;
}
