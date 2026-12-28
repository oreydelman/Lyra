import crypto from 'crypto';

// Keys for codes and hashed identifiers are derived from JWT_SECRET, so there is no new secret to
// configure, and leaking one derived key does not reveal the signing key.
const deriveKey = (label: string) =>
  Buffer.from(
    crypto.hkdfSync('sha256', process.env.JWT_SECRET as string, '', `lyra-auth:${label}`, 32)
  );

let codeKey: Buffer | undefined;
let subjectKey: Buffer | undefined;

const getCodeKey = () => (codeKey ??= deriveKey('codes'));
const getSubjectKey = () => (subjectKey ??= deriveKey('subjects'));

const hmac = (key: Buffer, value: string) =>
  crypto.createHmac('sha256', key).update(value).digest('hex');

export const hashAuthCode = (purpose: string, email: string, code: string) =>
  hmac(getCodeKey(), `${purpose}\n${email}\n${code}`);

export const hashSubject = (value: string) => hmac(getSubjectKey(), value);

export const equalHashes = (a: string, b: string) => {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');

  return left.length === right.length && crypto.timingSafeEqual(left, right);
};

export const generateNumericCode = (length: number) =>
  Array.from({ length }, () => crypto.randomInt(0, 10).toString()).join('');
