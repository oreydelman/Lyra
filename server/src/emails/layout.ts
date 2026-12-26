import { escapeHtml } from './escapeHtml';
import { COLORS, FONT, HEAD_STYLE } from './styles';
import { EmailLocale, EmailNote } from './types';

const SITE_URL = 'https://lyra-il.com';
const SITE_LABEL = 'lyra-il.com';
const ICON_URL = `${SITE_URL}/emailIcon.png`;

const TAGLINE: Readonly<Record<EmailLocale, string>> = {
  he: 'כמה באמת נשאר עד סוף החודש',
  en: "What's really left until month end",
};

interface EmailFrame {
  locale: EmailLocale;
  preview: string;
  title: string;
  intro: string;
  notes: EmailNote[];
}

interface Direction {
  dir: 'rtl' | 'ltr';
  start: 'right' | 'left';
  end: 'right' | 'left';
}

const directionOf = (locale: EmailLocale): Direction =>
  locale === 'he'
    ? { dir: 'rtl', start: 'right', end: 'left' }
    : { dir: 'ltr', start: 'left', end: 'right' };

// Without the filler, inboxes pad a short preview with the start of the body.
const renderPreview = (preview: string) =>
  `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${COLORS.background};">${escapeHtml(preview)}${'&#847;&zwnj;&nbsp;'.repeat(90)}</div>`;

const renderHeader = ({ start }: Direction) =>
  `<tr><td align="${start}" style="padding:0 0 36px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" width="35"><img src="${ICON_URL}" alt="" width="35" height="35" style="display:block;border:0;width:35px;height:35px;" /></td>
<td width="12" style="font-size:0;line-height:0;">&nbsp;</td>
<td valign="middle" class="title" style="${FONT}font-size:20px;font-weight:700;color:${COLORS.title};">Lyra</td>
</tr></table>
</td></tr>`;

const renderNote = ({ text, link }: EmailNote) => {
  const anchor = link
    ? ` <a class="link" href="${escapeHtml(link.href)}" style="color:${COLORS.accent};text-decoration:underline;">${escapeHtml(link.label)}</a>`
    : '';

  return `${escapeHtml(text)}${anchor}`;
};

const renderFooter = ({ start, end }: Direction, locale: EmailLocale) =>
  `<tr><td class="line" style="border-top:1px solid ${COLORS.divider};padding:24px 0 0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="${start}" class="muted" style="${FONT}font-size:14px;line-height:21px;text-align:${start};color:${COLORS.muted};">${escapeHtml(TAGLINE[locale])}</td>
<td align="${end}" style="${FONT}font-size:14px;line-height:21px;text-align:${end};white-space:nowrap;padding-${start}:12px;"><a class="link" dir="ltr" href="${SITE_URL}" style="color:${COLORS.accent};text-decoration:none;">${SITE_LABEL}</a></td>
</tr></table>
</td></tr>`;

export const renderEmailHtml = (
  { locale, preview, title, intro, notes }: EmailFrame,
  blockRows: string
) => {
  const direction = directionOf(locale);
  const { dir, start } = direction;
  const textStyle = `${FONT}text-align:${start};overflow-wrap:anywhere;word-break:break-word;`;

  return `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<title>Lyra</title>
<style>${HEAD_STYLE}</style>
</head>
<body class="bg" dir="${dir}" style="margin:0;padding:0;background-color:${COLORS.background};">
${renderPreview(preview)}
<table role="presentation" class="bg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.background}" style="background-color:${COLORS.background};">
<tr><td align="center" style="padding:40px 24px;">
<!--[if mso]><table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;table-layout:fixed;">
${renderHeader(direction)}
<tr><td align="${start}" class="title" style="${textStyle}font-size:28px;line-height:36px;font-weight:700;color:${COLORS.title};padding:0 0 8px;">${escapeHtml(title)}</td></tr>
<tr><td align="${start}" class="body" style="${textStyle}font-size:17px;line-height:27px;color:${COLORS.body};padding:0 0 32px;">${escapeHtml(intro)}</td></tr>
${blockRows}
<tr><td align="${start}" class="muted" style="${textStyle}font-size:15px;line-height:24px;color:${COLORS.muted};padding:32px 0;">${notes.map(renderNote).join('<br />')}</td></tr>
${renderFooter(direction, locale)}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
};

export const renderEmailText = (
  { locale, title, intro, notes }: EmailFrame,
  blockLines: string[]
) =>
  [
    'Lyra',
    title,
    intro,
    blockLines.join('\n'),
    notes.map(({ text, link }) => (link ? `${text} ${link.label}: ${link.href}` : text)).join('\n'),
    `${TAGLINE[locale]}\n${SITE_LABEL}`,
  ].join('\n\n');
