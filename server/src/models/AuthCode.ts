import mongoose, { Schema, Types } from 'mongoose';

export type AuthCodePurpose = 'signup' | 'reset' | 'set_password';

// One live code per email and purpose. A pending signup lives here, never in the User collection,
// until its code is entered; the document expires on its own if nobody finishes.
export interface IAuthCode {
  _id: Types.ObjectId;
  purpose: AuthCodePurpose;
  email: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  lastSentAt: Date;
  verifiedAt?: Date | null;
  pendingSignup?: {
    name: string;
    passwordHash: string;
  };
  createdAt?: Date;
}

const AuthCodeSchema = new Schema<IAuthCode>(
  {
    purpose: { type: String, enum: ['signup', 'reset', 'set_password'], required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
    lastSentAt: { type: Date, required: true },
    verifiedAt: { type: Date, default: null },
    pendingSignup: {
      name: { type: String },
      passwordHash: { type: String },
    },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'auth_codes' }
);

AuthCodeSchema.index({ purpose: 1, email: 1 }, { unique: true });
AuthCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model<IAuthCode>('AuthCode', AuthCodeSchema);
