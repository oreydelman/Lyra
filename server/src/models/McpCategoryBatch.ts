import mongoose, { Schema, Types } from 'mongoose';

export type McpCategoryBatchStatus = 'previewed' | 'saved' | 'undone';

export const UNDO_SKIP_REASONS = [
  'changedAgain',
  'deleted',
  'rebuilt',
  'oldCategoryDeleted',
] as const;

export type UndoSkipReason = (typeof UNDO_SKIP_REASONS)[number];

export interface IMcpCategoryChange {
  // A payment is one saved transaction. A series is the recurring template, whose category every
  // payment that isn't saved yet takes.
  kind: 'payment' | 'series';
  targetId: Types.ObjectId;
  // Set on a payment of a series, to tell a deleted payment from a rebuilt one.
  templateId?: Types.ObjectId;
  occurrenceMonth?: string;
  name: string;
  date?: Date;
  fromCategoryId: Types.ObjectId | null;
  fromCategoryName: string | null;
  toCategoryId: Types.ObjectId;
  toCategoryName: string;
  // When the target was last edited at the time of the preview. Any later edit fails the save.
  seenAt: Date | null;
}

export interface IMcpCategoryBatch {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  // Null once the person deletes their account while the household lives on.
  userId: Types.ObjectId | null;
  connectionId: Types.ObjectId;
  appName: string;
  status: McpCategoryBatchStatus;
  changes: IMcpCategoryChange[];
  // Which changes an undo left alone, by their place in `changes`.
  skipped?: { index: number; reason: UndoSkipReason }[];
  savedAt?: Date;
  undoneAt?: Date;
  expiresAt: Date;
  createdAt?: Date;
}

const McpCategoryChangeSchema = new Schema<IMcpCategoryChange>(
  {
    kind: { type: String, enum: ['payment', 'series'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    templateId: { type: Schema.Types.ObjectId },
    occurrenceMonth: { type: String },
    name: { type: String, default: '' },
    date: { type: Date },
    fromCategoryId: { type: Schema.Types.ObjectId, default: null },
    fromCategoryName: { type: String, default: null },
    toCategoryId: { type: Schema.Types.ObjectId, required: true },
    toCategoryName: { type: String, required: true },
    seenAt: { type: Date, default: null },
  },
  { _id: false }
);

// Not an event collection: the app works from these records. A preview is what a save applies, and a
// saved batch is what the household sees and can undo. Audit events about them are in
// mcp_audit_events. Kept until `expiresAt`: an hour for a preview, a year once it is saved.
const McpCategoryBatchSchema = new Schema<IMcpCategoryBatch>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: 'Workspace', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    connectionId: { type: Schema.Types.ObjectId, ref: 'McpConnection', required: true },
    appName: { type: String, required: true },
    status: { type: String, enum: ['previewed', 'saved', 'undone'], required: true },
    changes: { type: [McpCategoryChangeSchema], required: true },
    skipped: {
      type: [
        new Schema(
          {
            index: { type: Number, required: true },
            reason: { type: String, enum: UNDO_SKIP_REASONS, required: true },
          },
          { _id: false }
        ),
      ],
      default: undefined,
    },
    savedAt: { type: Date },
    undoneAt: { type: Date },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'mcp_category_batches' }
);

McpCategoryBatchSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
McpCategoryBatchSchema.index({ workspaceId: 1, savedAt: -1 });
McpCategoryBatchSchema.index({ connectionId: 1, status: 1, savedAt: -1 });

export default mongoose.model<IMcpCategoryBatch>('McpCategoryBatch', McpCategoryBatchSchema);
