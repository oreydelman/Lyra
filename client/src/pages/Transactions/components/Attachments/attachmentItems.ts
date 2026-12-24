import { AttachmentDto } from '@lyra/shared';

export type AttachmentItemStatus = 'pending' | 'uploading' | 'uploaded' | 'removing' | 'failed';

export interface AttachmentItem {
  key: string;
  name: string;
  mime: string;
  size: number;
  status: AttachmentItemStatus;
  fileId?: string;
  file?: File;
}

export interface AttachmentsController {
  items: AttachmentItem[];
  canAddMore: boolean;
  isBusy: boolean;
  addFiles: (files: File[]) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
  retryItem: (key: string) => Promise<void>;
  uploadPending: (transactionId: string) => Promise<number>;
  clear: () => void;
}

export const toUploadedItem = (attachment: AttachmentDto): AttachmentItem => ({
  key: attachment.fileId,
  name: attachment.name,
  mime: attachment.mime,
  size: attachment.size,
  status: 'uploaded',
  fileId: attachment.fileId,
});
