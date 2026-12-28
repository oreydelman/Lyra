import argon2 from 'argon2';

// OWASP's argon2id baseline (19 MiB, 2 passes, 1 lane): about 35 ms per hash on the production image.
export const PASSWORD_HASH_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export const hashPassword = (password: string) => argon2.hash(password, PASSWORD_HASH_OPTIONS);

export const verifyPassword = async (hash: string, password: string) => {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
};

let dummyHash: Promise<string> | undefined;

// Spends the same time as a real check when there is no hash to check, so response timing does
// not reveal whether an email has a password.
export const verifyAgainstDummy = async (password: string) => {
  dummyHash ??= hashPassword('lyra-dummy-password-never-matches');
  await verifyPassword(await dummyHash, password);

  return false;
};
