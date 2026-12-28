import { Resend } from 'resend';

import { EmailContent } from '../emails/types';

const SENDER = 'Lyra <hello@send.lyra-il.com>';
const QUOTA_ERRORS = new Set(['daily_quota_exceeded', 'monthly_quota_exceeded']);

let resendClient: Resend | undefined;
const getResend = () => (resendClient ??= new Resend(process.env.RESEND_API_KEY!));

export interface Delivery {
  delivered: boolean;
  reason?: string;
}

// Only the kind of email and the error name: a subject, address or message can carry the code.
const reportFailure = (email: string, reason: string): Delivery => {
  const message = QUOTA_ERRORS.has(reason) ? 'Email sending limit reached' : 'Email not sent';
  console.error(JSON.stringify({ level: 'error', message, email, reason }));

  return { delivered: false, reason };
};

// Resend reports most failures in its result instead of throwing, so both are treated as failed.
export const deliverEmail = async (
  email: string,
  to: string,
  content: EmailContent
): Promise<Delivery> => {
  if (!process.env.RESEND_API_KEY) {
    return { delivered: false, reason: 'RESEND_API_KEY not configured' };
  }

  try {
    const result = await getResend().emails.send({ from: SENDER, to, ...content });

    if (result?.error) {
      return reportFailure(email, result.error.name);
    }

    return { delivered: true };
  } catch (err) {
    return reportFailure(email, err instanceof Error ? err.name : 'unknown');
  }
};
