import mongoose, { Schema, Types } from 'mongoose';

export const AUTH_AUDIT_EVENT_TYPES = [
  'password_login_succeeded',
  'password_login_failed',
  'signup_code_sent',
  'signup_completed',
  'signup_password_linked',
  'code_failed',
  'reset_code_requested',
  'password_reset',
  'password_set',
  'rate_limited',
  'google_link_refused_unverified',
] as const;

export type AuthAuditEventType = (typeof AUTH_AUDIT_EVENT_TYPES)[number];

// Audit class: security-relevant sign-in and password events. 365-day TTL (not 7 years) because
// Google sign-ins stay in UserActivityEvent, so this collection is not every audit event in the app.
// No email or IP in the clear: subjectHash is a keyed hash, enough to spot spikes on one address.
export interface IAuthAuditEvent {
  type: AuthAuditEventType;
  userId?: Types.ObjectId | null;
  subjectHash?: string | null;
  ipHash?: string | null;
  createdAt?: Date;
}

const AuthAuditEventSchema = new Schema<IAuthAuditEvent>(
  {
    type: { type: String, enum: AUTH_AUDIT_EVENT_TYPES, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    subjectHash: { type: String, default: null },
    ipHash: { type: String, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'auth_audit_events' }
);

AuthAuditEventSchema.index({ type: 1, createdAt: -1 });
AuthAuditEventSchema.index({ subjectHash: 1, createdAt: -1 });
AuthAuditEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });

export default mongoose.model<IAuthAuditEvent>('AuthAuditEvent', AuthAuditEventSchema);
