import { Resend } from 'resend';

import { AuthCodePurpose } from '../models/AuthCode';

export type EmailLocale = 'he' | 'en';

const SENDER = 'Lyra <hello@send.lyra-il.com>';

let resendClient: Resend | undefined;
const getResend = () => (resendClient ??= new Resend(process.env.RESEND_API_KEY!));

interface CodeEmailCopy {
  subject: string;
  intro: string;
  validity: string;
  ignore: string;
}

const COPY: Readonly<Record<EmailLocale, Record<AuthCodePurpose, CodeEmailCopy>>> = {
  he: {
    signup: {
      subject: 'קוד האימות שלך ל-Lyra',
      intro: 'זה הקוד לאימות האימייל שלך ב-Lyra:',
      validity: 'הקוד בתוקף ל-10 דקות.',
      ignore: 'אם לא נרשמת ל-Lyra, אפשר להתעלם מהמייל הזה.',
    },
    reset: {
      subject: 'קוד לבחירת סיסמה חדשה ב-Lyra',
      intro: 'זה הקוד לבחירת סיסמה חדשה ב-Lyra:',
      validity: 'הקוד בתוקף ל-10 דקות.',
      ignore: 'אם לא ביקשת לאפס סיסמה, אפשר להתעלם מהמייל הזה. הסיסמה שלך לא השתנתה.',
    },
    set_password: {
      subject: 'קוד להגדרת סיסמה ב-Lyra',
      intro: 'זה הקוד להגדרת סיסמה לחשבון שלך ב-Lyra:',
      validity: 'הקוד בתוקף ל-10 דקות.',
      ignore: 'אם לא ביקשת להגדיר סיסמה, אפשר להתעלם מהמייל הזה.',
    },
  },
  en: {
    signup: {
      subject: 'Your Lyra verification code',
      intro: 'Here is the code to verify your email for Lyra:',
      validity: 'The code is valid for 10 minutes.',
      ignore: "If you didn't sign up for Lyra, you can ignore this email.",
    },
    reset: {
      subject: 'Your code to choose a new Lyra password',
      intro: 'Here is the code to choose a new password for Lyra:',
      validity: 'The code is valid for 10 minutes.',
      ignore:
        "If you didn't ask to reset your password, you can ignore this email. Your password hasn't changed.",
    },
    set_password: {
      subject: 'Your code to set a Lyra password',
      intro: 'Here is the code to set a password for your Lyra account:',
      validity: 'The code is valid for 10 minutes.',
      ignore: "If you didn't ask to set a password, you can ignore this email.",
    },
  },
};

const renderCodeText = (copy: CodeEmailCopy, code: string) =>
  `${copy.intro}\n\n${code}\n\n${copy.validity}\n${copy.ignore}`;

const renderCodeHtml = (copy: CodeEmailCopy, code: string, locale: EmailLocale) => {
  const dir = locale === 'he' ? 'rtl' : 'ltr';
  const align = locale === 'he' ? 'right' : 'left';

  return `<!DOCTYPE html>
<html dir="${dir}" lang="${locale}">
  <head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
  <body dir="${dir}" style="margin:0;padding:0;background-color:#f3f1fb;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f1fb;">
      <tr><td align="center" style="padding:32px 16px;">
        <table role="presentation" width="420" cellpadding="0" cellspacing="0" border="0" style="max-width:420px;width:100%;background-color:#ffffff;border:1px solid #e6e3f4;border-radius:16px;">
          <tr><td align="center" style="padding:18px 24px;border-bottom:1px solid #eeeeee;"><span style="font-size:18px;font-weight:700;">Lyra</span></td></tr>
          <tr><td align="${align}" style="padding:28px;font-size:15px;line-height:1.6;">${copy.intro}</td></tr>
          <tr><td align="center" style="padding:0 28px 8px;"><span dir="ltr" style="display:inline-block;font-size:32px;font-weight:700;letter-spacing:8px;padding:12px 20px;background-color:#f3f1fb;border-radius:12px;">${code}</span></td></tr>
          <tr><td align="${align}" style="padding:16px 28px 28px;font-size:13px;line-height:1.6;color:#555;">${copy.validity}<br/>${copy.ignore}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
};

interface AuthCodeEmail {
  to: string;
  code: string;
  purpose: AuthCodePurpose;
  locale: EmailLocale;
}

// Resend reports most failures in its result instead of throwing, so both are treated as failed.
// Nothing about the recipient or the code is logged.
export const sendAuthCodeEmail = async ({ to, code, purpose, locale }: AuthCodeEmail) => {
  if (!process.env.RESEND_API_KEY) {
    return { delivered: false };
  }

  const copy = COPY[locale][purpose];

  try {
    const result = await getResend().emails.send({
      from: SENDER,
      to,
      subject: copy.subject,
      text: renderCodeText(copy, code),
      html: renderCodeHtml(copy, code, locale),
    });

    if (result?.error) {
      console.error(
        JSON.stringify({
          level: 'error',
          message: 'Auth email rejected',
          purpose,
          reason: result.error.name,
        })
      );
      return { delivered: false };
    }

    return { delivered: true };
  } catch (err) {
    console.error(
      JSON.stringify({
        level: 'error',
        message: 'Auth email failed',
        purpose,
        reason: err instanceof Error ? err.name : 'unknown',
      })
    );
    return { delivered: false };
  }
};
