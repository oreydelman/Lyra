import { Types } from 'mongoose';

import { hashSubject } from '../auth/secrets';
import { AuthAuditEventType } from '../models/AuthAuditEvent';
import { insertAuthAuditEvent } from '../repositories/authAuditEventRepository';

interface AuthEventInput {
  type: AuthAuditEventType;
  userId?: string | null;
  email?: string;
  ip?: string;
}

// Never throws: a failed audit write must not change what the person sees.
export const recordAuthEvent = async ({ type, userId, email, ip }: AuthEventInput) => {
  try {
    await insertAuthAuditEvent({
      type,
      userId: userId ? new Types.ObjectId(userId) : null,
      subjectHash: email ? hashSubject(`email:${email}`) : null,
      ipHash: ip ? hashSubject(`ip:${ip}`) : null,
    });
  } catch {
    console.error(
      JSON.stringify({ level: 'error', message: 'Failed to record auth audit event', type })
    );
  }
};
