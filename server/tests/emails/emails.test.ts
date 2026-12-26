import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const send = vi.fn();

vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

import { buildCodeEmail } from '../../src/emails/codeEmail';
import { buildInvitationEmail } from '../../src/emails/invitationEmail';
import { deliverEmail } from '../../src/services/emailDelivery';

const logged: string[] = [];

beforeEach(() => {
  send.mockReset();
  logged.length = 0;
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    logged.push(args.join(' '));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const CODE_EMAILS = [
  ['he', 'signup', 'קוד ההרשמה שלך: 481936', 'כדי לסיים את ההרשמה', 'ברוך הבא ל-Lyra'],
  ['he', 'reset', 'קוד לסיסמה חדשה: 481936', 'כדי לבחור סיסמה חדשה', 'בחירת סיסמה חדשה'],
  ['he', 'set_password', 'קוד להגדרת סיסמה: 481936', 'כדי להגדיר סיסמה', 'הגדרת סיסמה'],
  ['en', 'signup', 'Your sign-up code: 481936', 'finish signing up', 'Welcome to Lyra'],
  [
    'en',
    'reset',
    'Your new password code: 481936',
    'choose a new password',
    'Choose a new password',
  ],
  ['en', 'set_password', 'Your code to set a password: 481936', 'set a password', 'Set a password'],
] as const;

describe('code emails', () => {
  it.each(CODE_EMAILS)('writes the %s %s email', (locale, purpose, subject, preview, title) => {
    const email = buildCodeEmail(purpose, '481936', locale);
    const dir = locale === 'he' ? 'rtl' : 'ltr';

    expect(email.subject).toBe(subject);
    expect(email.html).toContain(`<html lang="${locale}" dir="${dir}">`);
    expect(email.html).toContain(preview);
    expect(email.html).toContain(title);
    expect(email.text).toContain(title);
  });

  it('keeps the code as six joined digits that read left to right', () => {
    const { html, text } = buildCodeEmail('signup', '000123', 'he');

    expect(html).toMatch(/<div dir="ltr"[^>]*white-space:nowrap[^>]*>000123<\/div>/);
    expect(text.split('\n')).toContain('000123');
  });
});

describe('invitation email', () => {
  const link = 'https://lyra-il.com/invitations/abc';

  it('names the household and the inviter, and links the button and the fallback alike', () => {
    const email = buildInvitationEmail({ inviterName: 'דנה', workspaceName: 'הבית', link });

    expect(email.subject).toBe('הוזמנת למשק בית משותף');
    expect(email.html).toContain('דנה מחכה לך ב-Lyra');
    expect(email.html).toContain('קיבלת הזמנה מדנה');
    expect(email.html.split(`href="${link}"`)).toHaveLength(3);
    expect(email.html).not.toContain(`>${link}<`);
    expect(email.text).toContain(link);
    expect(email.text).toContain('משק בית משותף');
  });

  it('does not open the preview with an English name', () => {
    const { html } = buildInvitationEmail({ inviterName: 'Dana', workspaceName: 'Home', link });

    expect(html).toContain('קיבלת הזמנה לנהל יחד את משק הבית');
    expect(html).toContain('מ-Dana');
  });

  it('escapes names typed by people', () => {
    const { html } = buildInvitationEmail({
      inviterName: '<img src=x onerror="a">',
      workspaceName: "Tom & Jerry's <b>",
      link,
    });

    expect(html).not.toContain('<img src=x');
    expect(html).toContain('Tom &amp; Jerry&#39;s &lt;b&gt;');
  });
});

describe('sending', () => {
  const content = buildCodeEmail('signup', '482917', 'he');

  it.each(['daily_quota_exceeded', 'monthly_quota_exceeded'])(
    'says in the log that the limit was reached on %s',
    async name => {
      send.mockResolvedValue({ data: null, error: { name, message: 'a@b.co 482917' } });

      const result = await deliverEmail('code:signup', 'a@b.co', content);

      expect(result).toEqual({ delivered: false, reason: name });
      expect(logged.join('\n')).toContain('Email sending limit reached');
      expect(logged.join('\n')).not.toMatch(/a@b\.co|482917/);
    }
  );

  it('never logs the code, subject or address when sending throws', async () => {
    send.mockRejectedValue(new Error(`${content.subject} to a@b.co`));

    await deliverEmail('code:signup', 'a@b.co', content);

    expect(logged.join('\n')).not.toMatch(/a@b\.co|482917/);
  });
});
