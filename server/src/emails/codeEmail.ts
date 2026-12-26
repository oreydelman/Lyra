import { AuthCodePurpose } from '../models/AuthCode';
import { escapeHtml } from './escapeHtml';
import { renderEmailHtml, renderEmailText } from './layout';
import { COLORS, FONT } from './styles';
import { EmailContent, EmailLocale } from './types';

interface CodeEmailCopy {
  subject: string;
  preview: string;
  title: string;
  intro: string;
  ignore: string;
}

interface LocaleCopy {
  validity: string;
  secrecy: string;
  purposes: Record<AuthCodePurpose, CodeEmailCopy>;
}

// The subject ends with the code. A Hebrew one must not start or end with an English word.
const COPY: Readonly<Record<EmailLocale, LocaleCopy>> = {
  he: {
    validity: 'בתוקף ל-10 דקות',
    secrecy: 'אל תמסור את הקוד לאף אחד. אף אחד מ-Lyra לא יבקש אותו ממך.',
    purposes: {
      signup: {
        subject: 'קוד ההרשמה שלך',
        preview: 'הזן אותו כדי לסיים את ההרשמה, בתוקף ל-10 דקות',
        title: 'ברוך הבא ל-Lyra',
        intro: 'הזן את הקוד הזה כדי לסיים את ההרשמה.',
        ignore: 'לא נרשמת ל-Lyra? אפשר להתעלם מהמייל, לא ייפתח חשבון.',
      },
      reset: {
        subject: 'קוד לסיסמה חדשה',
        preview: 'הזן אותו כדי לבחור סיסמה חדשה, בתוקף ל-10 דקות',
        title: 'בחירת סיסמה חדשה',
        intro: 'הזן את הקוד הזה ב-Lyra כדי לבחור סיסמה חדשה.',
        ignore: 'לא ביקשת סיסמה חדשה? אפשר להתעלם מהמייל, הסיסמה שלך לא השתנתה.',
      },
      set_password: {
        subject: 'קוד להגדרת סיסמה',
        preview: 'הזן אותו כדי להגדיר סיסמה, בתוקף ל-10 דקות',
        title: 'הגדרת סיסמה',
        intro: 'הזן את הקוד הזה ב-Lyra כדי להגדיר סיסמה לחשבון שלך.',
        ignore: 'לא ביקשת את הקוד? אפשר להתעלם מהמייל, שום דבר לא ישתנה.',
      },
    },
  },
  en: {
    validity: 'Valid for 10 minutes',
    secrecy: "Don't share this code. No one from Lyra will ask you for it.",
    purposes: {
      signup: {
        subject: 'Your sign-up code',
        preview: 'Enter it to finish signing up. Valid for 10 minutes',
        title: 'Welcome to Lyra',
        intro: 'Enter this code to finish signing up.',
        ignore: "Didn't sign up for Lyra? Ignore this email and no account will be opened.",
      },
      reset: {
        subject: 'Your new password code',
        preview: 'Enter it to choose a new password. Valid for 10 minutes',
        title: 'Choose a new password',
        intro: 'Enter this code in Lyra to choose a new password.',
        ignore: "Didn't ask for a new password? Ignore this email, your password hasn't changed.",
      },
      set_password: {
        subject: 'Your code to set a password',
        preview: 'Enter it to set a password. Valid for 10 minutes',
        title: 'Set a password',
        intro: 'Enter this code in Lyra to set a password for your account.',
        ignore: "Didn't ask for this code? Ignore this email and nothing will change.",
      },
    },
  },
};

// Letter spacing, never spaces, so that copying the code gives the digits alone.
const renderCodeBlock = (code: string, validity: string) =>
  `<tr><td align="center" class="tint" bgcolor="${COLORS.tint}" style="background-color:${COLORS.tint};border-radius:14px;padding:26px 8px 22px;text-align:center;">
<div dir="ltr" class="accent-text" style="${FONT}direction:ltr;white-space:nowrap;-webkit-user-select:all;user-select:all;font-size:40px;line-height:48px;font-weight:700;letter-spacing:10px;padding-left:10px;color:${COLORS.accentText};">${escapeHtml(code)}</div>
<div class="muted" style="${FONT}font-size:15px;line-height:23px;padding-top:8px;color:${COLORS.muted};">${escapeHtml(validity)}</div>
</td></tr>`;

export const buildCodeEmail = (
  purpose: AuthCodePurpose,
  code: string,
  locale: EmailLocale
): EmailContent => {
  const { validity, secrecy, purposes } = COPY[locale];
  const { subject, preview, title, intro, ignore } = purposes[purpose];
  const frame = { locale, preview, title, intro, notes: [{ text: ignore }, { text: secrecy }] };

  return {
    subject: `${subject}: ${code}`,
    html: renderEmailHtml(frame, renderCodeBlock(code, validity)),
    text: renderEmailText(frame, [code, validity]),
  };
};
