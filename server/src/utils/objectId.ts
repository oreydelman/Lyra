import { Types } from 'mongoose';

const OBJECT_ID = /^[0-9a-f]{24}$/i;

// Stricter than ObjectId.isValid(), which also takes any text of 12 characters.
export const isObjectId = (value: unknown): value is string =>
  typeof value === 'string' && OBJECT_ID.test(value);

export const toObjectIdOrNull = (value: string | null) =>
  isObjectId(value) ? new Types.ObjectId(value) : null;
