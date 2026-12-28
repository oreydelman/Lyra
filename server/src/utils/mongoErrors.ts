const MONGO_DUPLICATE_KEY_CODE = 11000;

export const isDuplicateKeyError = (err: unknown) =>
  typeof err === 'object' &&
  err !== null &&
  (err as { code?: unknown }).code === MONGO_DUPLICATE_KEY_CODE;
