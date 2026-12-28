import { ClientSession, Types } from 'mongoose';

import AuthAuditEvent, { IAuthAuditEvent } from '../models/AuthAuditEvent';

export const insertAuthAuditEvent = (event: IAuthAuditEvent) => AuthAuditEvent.create(event);

export const anonymizeByUser = (userId: string, session?: ClientSession) =>
  AuthAuditEvent.updateMany(
    { userId: new Types.ObjectId(userId) },
    { $set: { userId: null } }
  ).session(session ?? null);
