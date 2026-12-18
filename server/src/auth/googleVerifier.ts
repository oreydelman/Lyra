import { OAuth2Client, TokenPayload } from 'google-auth-library';

const isFakeGoogleEnabled = process.env.E2E_FAKE_GOOGLE === 'true';

// The end-to-end tests cannot drive a real Google popup, so they sign in with a fake token. That
// would let anyone sign in as anyone, so the server refuses to start with it on in production.
if (isFakeGoogleEnabled && process.env.NODE_ENV === 'production') {
  throw new Error('E2E_FAKE_GOOGLE must not be enabled when NODE_ENV is production');
}

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const verifyWithGoogle = async (idToken: string): Promise<TokenPayload | undefined> => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  return ticket.getPayload();
};

const FAKE_TOKEN_PREFIX = 'e2e-fake-google:';

const verifyFakeToken = async (idToken: string): Promise<TokenPayload | undefined> => {
  if (!idToken.startsWith(FAKE_TOKEN_PREFIX)) {
    return undefined;
  }

  return JSON.parse(
    Buffer.from(idToken.slice(FAKE_TOKEN_PREFIX.length), 'base64url').toString('utf8')
  );
};

export const verifyGoogleIdToken = isFakeGoogleEnabled ? verifyFakeToken : verifyWithGoogle;
