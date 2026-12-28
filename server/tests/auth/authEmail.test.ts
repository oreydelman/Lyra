import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const send = vi.fn();

vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

import { sendAuthCodeEmail } from '../../src/services/authEmailService';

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

describe('auth code email', () => {
  it.each([
    ['he', 'rtl'],
    ['en', 'ltr'],
  ] as const)('writes the %s email %s, with the code, for every purpose', async (locale, dir) => {
    send.mockResolvedValue({ data: { id: '1' }, error: null });

    for (const purpose of ['signup', 'reset', 'set_password'] as const) {
      send.mockClear();
      await sendAuthCodeEmail({ to: 'a@b.co', code: '000123', purpose, locale });

      const sent = send.mock.calls[0][0];
      expect(sent.html).toContain(`lang="${locale}" dir="${dir}"`);
      expect(sent.html).toContain('000123');
      expect(sent.subject).toContain('000123');
    }
  });

  it('reports a rejected send as not delivered, without logging the address or the code', async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: 'validation_error', message: 'bad a@b.co' },
    });

    const result = await sendAuthCodeEmail({
      to: 'a@b.co',
      code: '482917',
      purpose: 'reset',
      locale: 'he',
    });

    expect(result).toEqual({ delivered: false });
    expect(logged.join('\n')).not.toMatch(/a@b\.co|482917/);
  });

  it('reports a thrown send as not delivered, without logging the address or the code', async () => {
    send.mockRejectedValue(new Error('network down for a@b.co'));

    const result = await sendAuthCodeEmail({
      to: 'a@b.co',
      code: '482917',
      purpose: 'signup',
      locale: 'en',
    });

    expect(result).toEqual({ delivered: false });
    expect(logged.join('\n')).not.toMatch(/a@b\.co|482917/);
  });

  it('does not send when no Resend key is configured', async () => {
    const saved = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    try {
      expect(
        await sendAuthCodeEmail({ to: 'a@b.co', code: '1', purpose: 'signup', locale: 'he' })
      ).toEqual({
        delivered: false,
      });
      expect(send).not.toHaveBeenCalled();
    } finally {
      process.env.RESEND_API_KEY = saved;
    }
  });
});
