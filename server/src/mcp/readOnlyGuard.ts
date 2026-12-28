import { AsyncLocalStorage } from 'async_hooks';
import mongoose from 'mongoose';

const WRITE_METHODS = [
  'insertOne',
  'insertMany',
  'updateOne',
  'updateMany',
  'replaceOne',
  'deleteOne',
  'deleteMany',
  'findOneAndUpdate',
  'findOneAndReplace',
  'findOneAndDelete',
  'bulkWrite',
  'drop',
  'rename',
] as const;

const WRITE_PIPELINE_STAGES = ['$out', '$merge'];

export interface AttemptedWrite {
  collection: string;
  method: string;
  args: unknown[];
}

// Says yes to one narrow kind of write. Everything it doesn't recognize stays blocked.
export type WritePermit = (write: AttemptedWrite) => boolean;

const readOnlyScope = new AsyncLocalStorage<{ permit?: WritePermit }>();

export class ReadOnlyViolationError extends Error {
  constructor(operation: string) {
    super(`Write operation "${operation}" attempted inside a read-only MCP request`);
    this.name = 'ReadOnlyViolationError';
  }
}

const assertWritable = (write: AttemptedWrite) => {
  const scope = readOnlyScope.getStore();

  if (scope && !scope.permit?.(write)) {
    throw new ReadOnlyViolationError(`${write.collection}.${write.method}`);
  }
};

const hasWriteStage = (pipeline: unknown) =>
  Array.isArray(pipeline) &&
  pipeline.some(
    stage =>
      typeof stage === 'object' &&
      stage !== null &&
      WRITE_PIPELINE_STAGES.some(name => name in stage)
  );

type CollectionMethod = (this: unknown, ...args: unknown[]) => unknown;

const nameOf = (collection: unknown) =>
  String((collection as { collectionName?: unknown }).collectionName ?? 'unknown');

// Patched at the driver's Collection so every model, repository and raw query is covered no
// matter how or when it was defined. Outside a read-only scope the original method runs untouched.
const installDriverGuard = () => {
  const prototype = mongoose.mongo.Collection.prototype as unknown as Record<
    string,
    CollectionMethod
  >;

  WRITE_METHODS.forEach(method => {
    const original = prototype[method];

    prototype[method] = function guardedWrite(...args: unknown[]) {
      assertWritable({ collection: nameOf(this), method, args });

      return original.apply(this, args);
    };
  });

  const originalAggregate = prototype.aggregate;

  prototype.aggregate = function guardedAggregate(...args: unknown[]) {
    if (hasWriteStage(args[0])) {
      assertWritable({ collection: nameOf(this), method: 'aggregate with $out/$merge', args });
    }

    return originalAggregate.apply(this, args);
  };
};

installDriverGuard();

export const runReadOnly = <T>(work: () => Promise<T>): Promise<T> => readOnlyScope.run({}, work);

// The lock stays on and lets through only what the permit recognizes, only while `work` runs.
export const runWithPermit = <T>(permit: WritePermit, work: () => Promise<T>): Promise<T> =>
  readOnlyScope.run({ permit }, work);

export const isInReadOnlyScope = () => readOnlyScope.getStore() !== undefined;
