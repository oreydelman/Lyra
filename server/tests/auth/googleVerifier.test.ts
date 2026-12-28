import { describe, expect, it, vi } from 'vitest';

const google = vi.hoisted(() => {
  process.env.GOOGLE_CLIENT_ID = 'lyra-client-id';
  delete process.env.E2E_FAKE_GOOGLE;

  return { verifyIdToken: vi.fn() };
});

vi.mock('google-auth-library', () => ({
  OAuth2Client: class {
    verifyIdToken = google.verifyIdToken;
  },
}));

import { verifyGoogleIdToken } from '../../src/auth/googleVerifier';

describe('Google token check', () => {
  // Without the audience, a token issued to any other Google app would sign people in.
  it('asks Google to accept only tokens issued to Lyra', async () => {
    google.verifyIdToken.mockResolvedValue({ getPayload: () => ({ sub: 'g-1' }) });

    await expect(verifyGoogleIdToken('an-id-token')).resolves.toEqual({ sub: 'g-1' });
    expect(google.verifyIdToken).toHaveBeenCalledWith({
      idToken: 'an-id-token',
      audience: 'lyra-client-id',
    });
  });
});
