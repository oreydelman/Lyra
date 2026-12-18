import mongoose, { Schema } from 'mongoose';

// Rate-limit state for sign-in, signup, code entry and reset. Kept in Mongo so waits survive a
// restart; the key is a hash, so no email or IP is stored in the clear.
export interface IAuthThrottle {
  key: string;
  count: number;
  blockedUntil?: Date | null;
  expiresAt: Date;
}

const AuthThrottleSchema = new Schema<IAuthThrottle>(
  {
    key: { type: String, required: true },
    count: { type: Number, required: true, default: 0 },
    blockedUntil: { type: Date, default: null },
    expiresAt: { type: Date, required: true },
  },
  { collection: 'auth_throttles' }
);

AuthThrottleSchema.index({ key: 1 }, { unique: true });
AuthThrottleSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model<IAuthThrottle>('AuthThrottle', AuthThrottleSchema);
