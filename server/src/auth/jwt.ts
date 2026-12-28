import { UserRole } from '@lyra/shared';
import jwt, { JwtPayload } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_ISSUER = process.env.JWT_ISSUER as string;
const JWT_AUDIENCE = process.env.JWT_AUDIENCE as string;

export interface UserTokenPayload {
  userId: string;
  role: UserRole;
  issuedAt?: number;
}

const SESSION_TOKEN_LIFETIME = '90d';

// The one session token Lyra issues, whatever the sign-in method.
export const signSessionToken = (user: { _id: unknown; role: UserRole }) => {
  const userId = String(user._id);

  return jwt.sign({ userId, role: user.role }, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: SESSION_TOKEN_LIFETIME,
    issuer: JWT_ISSUER,
    audience: JWT_AUDIENCE,
    subject: userId,
  });
};

export function verifyAndExtractBearerToken(authHeader?: string): UserTokenPayload | null {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();

  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }) as JwtPayload;

    if (!decoded || typeof decoded.userId !== 'string') {
      return null;
    }

    return {
      userId: decoded.userId,
      role: decoded.role as UserRole,
      issuedAt: typeof decoded.iat === 'number' ? decoded.iat : undefined,
    };
  } catch {
    return null;
  }
}

export function extractUserDataFromBearerToken(authHeader?: string): UserTokenPayload {
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing Bearer token');
  }

  const userData = verifyAndExtractBearerToken(authHeader);

  if (!userData) {
    throw new Error('Invalid or expired token');
  }

  return userData;
}
