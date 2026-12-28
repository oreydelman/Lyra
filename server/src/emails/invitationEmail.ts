import { escapeHtml } from './escapeHtml';
import { renderEmailHtml, renderEmailText } from './layout';
import { COLORS, FONT } from './styles';
import { EmailContent } from './types';

const SUBJECT = 'הוזמנת למשק בית משותף';
const HOUSEHOLD_KIND = 'משק בית משותף';
const BUTTON = 'הצטרף למשק הבית';

interface InvitationDetails {
  inviterName: string;
  workspaceName: string;
  link: string;
}

const isHebrewStart = (name: string) => /^[\u0590-\u05FF]/.test(name.trim());

// Gmail shows a Hebrew line in the wrong order when it opens with an English word.
const previewFor = (inviterName: string) =>
  isHebrewStart(inviterName) ? `${inviterName} מחכה לך ב-Lyra` : 'קיבלת הזמנה לנהל יחד את משק הבית';

const from = (name: string) => (isHebrewStart(name) ? `מ${name}` : `מ-${name}`);

const renderInvitationBlock = (workspaceName: string, link: string) =>
  `<tr><td align="right" class="tint" bgcolor="${COLORS.tint}" style="background-color:${COLORS.tint};border-radius:14px;padding:22px 24px;text-align:right;overflow-wrap:anywhere;word-break:break-word;">
<div class="accent-text" style="${FONT}font-size:19px;line-height:27px;font-weight:700;color:${COLORS.accentText};">${escapeHtml(workspaceName)}</div>
<div class="muted" style="${FONT}font-size:15px;line-height:23px;color:${COLORS.muted};">${HOUSEHOLD_KIND}</div>
</td></tr>
<tr><td height="16" style="font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td align="center" bgcolor="${COLORS.accent}" style="background-color:${COLORS.accent};border-radius:12px;">
<a href="${escapeHtml(link)}" style="${FONT}display:block;padding:16px 24px;font-size:18px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;">${BUTTON}</a>
</td></tr>`;

export const buildInvitationEmail = ({
  inviterName,
  workspaceName,
  link,
}: InvitationDetails): EmailContent => {
  const frame = {
    locale: 'he' as const,
    preview: previewFor(inviterName),
    title: SUBJECT,
    intro: `קיבלת הזמנה ${from(inviterName)} לנהל יחד את משק הבית ב-Lyra, עם תמונה אחת משותפת של ההוצאות וההכנסות.`,
    notes: [
      { text: `ההזמנה בתוקף ל-7 ימים. לא מכיר את ${inviterName}? אפשר להתעלם מהמייל.` },
      { text: 'הכפתור לא עובד?', link: { label: 'פתח את ההזמנה מכאן', href: link } },
    ],
  };

  return {
    subject: SUBJECT,
    html: renderEmailHtml(frame, renderInvitationBlock(workspaceName, link)),
    text: renderEmailText(frame, [workspaceName, HOUSEHOLD_KIND, `${BUTTON}: ${link}`]),
  };
};
