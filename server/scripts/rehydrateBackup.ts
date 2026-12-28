import { Types } from 'mongoose';

// Strict 24-char lowercase-or-uppercase hex; matches Mongo ObjectId.toString() output.
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

// Strict ISO-8601 with millisecond precision — matches Date.prototype.toJSON() exactly,
// which is what JSON.stringify(new Date()) produces inside the backup.
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// Ids the schema stores as text; turning them into ObjectIds would hide them from every query.
const TEXT_ID_FIELDS: Readonly<Record<string, string[]>> = {
  attachment_files: ['workspaceId'],
};

type DocLike = Record<string, unknown>;

const rehydrateValue = (value: unknown): unknown => {
  if (typeof value === 'string') {
    if (OBJECT_ID_REGEX.test(value)) {
      return new Types.ObjectId(value);
    }

    if (ISO_DATE_REGEX.test(value)) {
      const parsed = new Date(value);

      // Round-trip guard: reject malformed ISO (e.g. Feb 30) where Date.parse silently corrects.
      if (!Number.isNaN(parsed.getTime()) && parsed.toISOString() === value) {
        return parsed;
      }
    }

    return value;
  }

  if (Array.isArray(value)) {
    return value.map(rehydrateValue);
  }

  if (value !== null && typeof value === 'object') {
    const out: DocLike = {};

    for (const [k, v] of Object.entries(value as DocLike)) {
      out[k] = rehydrateValue(v);
    }

    return out;
  }

  return value;
};

export const rehydrateDoc = (collectionName: string, doc: unknown): DocLike => {
  const restored = rehydrateValue(doc) as DocLike;

  for (const field of TEXT_ID_FIELDS[collectionName] ?? []) {
    restored[field] = (doc as DocLike)[field];
  }

  return restored;
};
