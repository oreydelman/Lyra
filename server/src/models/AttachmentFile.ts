import mongoose, { Schema, Types } from 'mongoose';

// One entry per file that lives in R2. A file without an entry is still in GridFS.
export interface IAttachmentFile {
  _id: Types.ObjectId;
  workspaceId: string;
  createdAt?: Date;
}

const AttachmentFileSchema = new Schema<IAttachmentFile>(
  {
    _id: { type: Schema.Types.ObjectId, required: true },
    workspaceId: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: 'attachment_files' }
);

export default mongoose.model<IAttachmentFile>('AttachmentFile', AttachmentFileSchema);
