import { Resend } from 'resend';

import { buildInvitationEmail } from '../emails/invitationEmail';
import { deliverEmail } from './emailDelivery';

const resend = new Resend(process.env.RESEND_API_KEY!);
const FEEDBACK_RECIPIENT_EMAIL = process.env.FEEDBACK_RECIPIENT_EMAIL!;
const APP_URL = process.env.APP_URL ?? 'http://localhost:3000';

interface FeedbackEmailPayload {
  message: string;
  email?: string;
  userId?: string;
  metadata: {
    route: string;
    month?: number;
    year?: number;
    accountId?: string;
  };
}

interface DeletionAlertPayload {
  userEmail: string;
  userName: string;
  reason: string | null;
  subReasons: string[];
  comment: string | null;
  wantsReply: boolean;
  transactionCount: number;
  daysSinceSignup: number;
  hadCompletedOnboarding: boolean;
  locale: 'he' | 'en';
}

export const sendDeletionAlert = async (
  payload: DeletionAlertPayload
): Promise<{ delivered: boolean; reason?: string }> => {
  if (!process.env.RESEND_API_KEY) {
    return { delivered: false, reason: 'RESEND_API_KEY not configured' };
  }

  const text = `User account deleted.

User:        ${payload.userName} <${payload.userEmail}>
Reason:      ${payload.reason ?? 'not selected'}
Details:     ${payload.subReasons.join(', ') || 'none'}
Comment:     ${payload.comment ?? 'none'}
Wants reply: ${payload.wantsReply ? 'YES - reply to the email above' : 'no'}

Transactions:      ${payload.transactionCount}
Days since signup: ${payload.daysSinceSignup}
Onboarded:         ${payload.hadCompletedOnboarding ? 'yes' : 'no'}
Locale:            ${payload.locale}
`;

  try {
    await resend.emails.send({
      from: 'Lyra <hello@send.lyra-il.com>',
      to: FEEDBACK_RECIPIENT_EMAIL,
      subject: `[Lyra] User deleted: ${payload.userEmail}`,
      text,
    });

    return { delivered: true };
  } catch (err) {
    // The error's message can quote the recipient, so only its name is kept.
    const reason = err instanceof Error ? err.name : 'unknown';
    console.error('Failed to send deletion alert email:', reason);
    return { delivered: false, reason };
  }
};

export const sendFeedback = async (payload: FeedbackEmailPayload) => {
  const text = `
Message:
${payload.message}

User email:
${payload.email ?? 'not provided'}

Context:
Route: ${payload.metadata.route}
`;

  await resend.emails.send({
    from: 'Lyra <hello@send.lyra-il.com>',
    to: FEEDBACK_RECIPIENT_EMAIL,
    subject: '[Lyra] New feedback',
    text,
  });
};

interface WorkspaceRemovalEmailPayload {
  to: string;
  workspaceName: string;
}

const renderRemovalHtml = (workspaceName: string): string => {
  const safeName = workspaceName
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return `<!DOCTYPE html>
<html dir="rtl" lang="he">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body dir="rtl" style="margin:0;padding:0;background-color:#f3f1fb;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f1fb;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="420" cellpadding="0" cellspacing="0" border="0" style="max-width:420px;width:100%;background-color:#ffffff;border:1px solid #e6e3f4;border-radius:16px;">
            <tr>
              <td align="center" style="padding:18px 24px;border-bottom:1px solid #eeeeee;">
                <span style="font-size:18px;font-weight:700;color:#1a1a1a;">Lyra</span>
              </td>
            </tr>
            <tr>
              <td align="right" style="padding:28px;font-size:15px;line-height:1.6;color:#1a1a1a;">
                הוסרת ממשק הבית המשותף "<strong>${safeName}</strong>".
                <br/><br/>
                <span style="color:#555;">
                  לא תהיה לך יותר גישה לנתונים של משק הבית הזה. הנתונים שיצרת
                  עדיין נשמרים שם עבור החברים הנותרים.
                </span>
              </td>
            </tr>
            <tr>
              <td align="right" style="border-top:1px solid #eeeeee;padding:18px 28px;font-size:12px;color:#888;">
                אם יש שאלות, אפשר לפנות אלינו דרך האפליקציה.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

export const sendWorkspaceRemovalNotification = async (
  payload: WorkspaceRemovalEmailPayload
): Promise<{ delivered: boolean; reason?: string }> => {
  if (!process.env.RESEND_API_KEY) {
    return { delivered: false, reason: 'RESEND_API_KEY not configured' };
  }

  const text = `הוסרת ממשק הבית המשותף "${payload.workspaceName}" ב-Lyra.

לא תהיה לך יותר גישה לנתונים של משק הבית הזה. הנתונים שיצרת עדיין נשמרים שם עבור החברים הנותרים.`;

  try {
    await resend.emails.send({
      from: 'Lyra <hello@send.lyra-il.com>',
      to: payload.to,
      subject: `הוסרת ממשק הבית "${payload.workspaceName}" ב-Lyra`,
      html: renderRemovalHtml(payload.workspaceName),
      text,
    });

    return { delivered: true };
  } catch (err) {
    // The error's message can quote the recipient, so only its name is kept.
    const reason = err instanceof Error ? err.name : 'unknown';
    console.error('Failed to send workspace removal email:', reason);
    return { delivered: false, reason };
  }
};

interface WorkspaceInvitationEmailPayload {
  to: string;
  inviterName: string;
  workspaceName: string;
  token: string;
}

export const sendWorkspaceInvitation = async ({
  to,
  inviterName,
  workspaceName,
  token,
}: WorkspaceInvitationEmailPayload) =>
  deliverEmail(
    'invitation',
    to,
    buildInvitationEmail({ inviterName, workspaceName, link: `${APP_URL}/invitations/${token}` })
  );
