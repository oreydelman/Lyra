import mongoose, { Schema, Types } from 'mongoose';

// One entry per file in R2, so a workspace's files and orphans can be found without listing the bucket.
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
