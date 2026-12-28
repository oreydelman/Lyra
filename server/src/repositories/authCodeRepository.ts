import { ClientSession, Types } from 'mongoose';

import AuthCode, { AuthCodePurpose, IAuthCode } from '../models/AuthCode';

interface CodeWrite {
  codeHash: string;
  expiresAt: Date;
  lastSentAt: Date;
  pendingSignup?: IAuthCode['pendingSignup'];
}

export const findCode = (purpose: AuthCodePurpose, email: string) =>
  AuthCode.findOne({ purpose, email }).lean<IAuthCode>();

// Replacing the hash is what makes an earlier code stop working.
export const upsertCode = (purpose: AuthCodePurpose, email: string, write: CodeWrite) =>
  AuthCode.findOneAndUpdate(
    { purpose, email },
    {
      $set: {
        codeHash: write.codeHash,
        expiresAt: write.expiresAt,
        lastSentAt: write.lastSentAt,
        attempts: 0,
        verifiedAt: null,
        pendingSignup: write.pendingSignup ?? null,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean<IAuthCode>();

export const incrementAttemptsBelow = (id: Types.ObjectId, maxAttempts: number) =>
  AuthCode.findOneAndUpdate(
    { _id: id, attempts: { $lt: maxAttempts } },
    { $inc: { attempts: 1 } },
    { new: true }
  ).lean<IAuthCode>();

export const markVerifiedOnce = (id: Types.ObjectId, codeHash: string, verifiedAt: Date) =>
  AuthCode.findOneAndUpdate(
    { _id: id, codeHash, verifiedAt: null },
    { $set: { verifiedAt } },
    { new: true }
  ).lean<IAuthCode>();

export const consumeCode = (id: Types.ObjectId, codeHash: string) =>
  AuthCode.findOneAndDelete({ _id: id, codeHash }).lean<IAuthCode>();

export const deleteCodeById = (id: Types.ObjectId) => AuthCode.deleteOne({ _id: id });

export const deleteCodesForEmail = (email: string, session?: ClientSession) =>
  AuthCode.deleteMany({ email }).session(session ?? null);

export const clearVerified = (id: Types.ObjectId) =>
  AuthCode.updateOne({ _id: id }, { $set: { verifiedAt: null } });
