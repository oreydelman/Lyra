import { DefaultAccountKey } from '@lyra/shared';
import mongoose, { Schema, Types } from 'mongoose';

export interface IAccount {
  _id: string;
  name: string;
  balance: number;
  overdraftLimit?: number | null;
  institution?: string;
  accountNumber?: string;
  icon?: string;
  currency?: string;
  isPrimary: boolean;
  checkpointBalance: number;
  checkpointDate?: Date;
  lastVerifiedAt?: Date;
  key?: DefaultAccountKey;
  userId: Types.ObjectId;
  workspaceId?: Types.ObjectId;
}

const AccountSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    balance: { type: Number, required: true, default: 0 },
    // In cents, as a positive number. No default: a missing limit means the person never gave one.
    overdraftLimit: { type: Number, min: 0 },
    institution: { type: String },
    accountNumber: { type: String },
    icon: { type: String },
    currency: { type: String, default: 'ILS' },
    isPrimary: { type: Boolean, default: false },
    checkpointBalance: { type: Number, default: 0 },
    checkpointDate: { type: Date },
    lastVerifiedAt: { type: Date },
    key: { type: String },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace' },
  },
  { timestamps: true }
);

AccountSchema.index(
  { workspaceId: 1, isPrimary: 1 },
  { unique: true, partialFilterExpression: { isPrimary: true } }
);
AccountSchema.index({ workspaceId: 1 });

export default mongoose.model<IAccount>('Account', AccountSchema, 'accounts');
