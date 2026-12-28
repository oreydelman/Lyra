import { ClientSession, Types } from 'mongoose';

import McpAuditEvent, { McpAuditEventType } from '../models/McpAuditEvent';

export const insert = (
  data: {
    type: McpAuditEventType;
    userId: Types.ObjectId;
    connectionId: Types.ObjectId;
    clientId?: string;
    detail?: string;
  },
  session?: ClientSession
) => new McpAuditEvent(data).save({ session });

export const anonymizeByUser = (userId: string, session?: ClientSession) =>
  McpAuditEvent.updateMany(
    { userId: new Types.ObjectId(userId) },
    { $set: { userId: null } }
  ).session(session ?? null);
