import { vi } from 'vitest';

export interface SentCode {
  to: string;
  code: string;
  purpose: string;
  locale: string;
}

// Shared with the vi.mock factories in each auth test file (vi.hoisted keeps them in one place).
export const authMailbox = {
  sent: [] as SentCode[],
  failNext: false,
  clear() {
    this.sent = [];
    this.failNext = false;
  },
  lastCodeFor(email: string, purpose?: string) {
    const target = email.trim().toLowerCase();
    const match = [...this.sent]
      .reverse()
      .find(m => m.to === target && (!purpose || m.purpose === purpose));

    return match?.code;
  },
};

export const fakeSendAuthCodeEmail = async (mail: SentCode) => {
  if (authMailbox.failNext) {
    authMailbox.failNext = false;
    return { delivered: false };
  }

  authMailbox.sent.push(mail);
  return { delivered: true };
};

export interface FakeGooglePayload {
  sub: string;
  email: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

// A test "Google ID token" is the JSON payload itself; the mocked verifier just parses it.
export const fakeGoogleToken = (payload: FakeGooglePayload) =>
  JSON.stringify({ name: 'Google User', ...payload });

export const fakeVerifyIdToken = vi.fn(async ({ idToken }: { idToken: string }) => ({
  getPayload: () => JSON.parse(idToken) as FakeGooglePayload,
}));
