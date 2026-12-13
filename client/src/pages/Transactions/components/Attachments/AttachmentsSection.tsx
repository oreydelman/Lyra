import { Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import FeedbackDialog from '@/components/features/feedback/FeedbackDialog';
import Column from '@/components/shared/layout/containers/Column';
import { useOpen } from '@/hooks/common/useOpen';
import { useIsSharedHousehold } from '@/hooks/entities/useIsSharedHousehold';
import AttachmentCard from '@/pages/Transactions/components/Attachments/AttachmentCard';
import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import AttachmentPreviewDialog from '@/pages/Transactions/components/Attachments/AttachmentPreviewDialog';
import AttachmentSourceMenu from '@/pages/Transactions/components/Attachments/AttachmentSourceMenu';
import LockedAttachmentsRow from '@/pages/Transactions/components/Attachments/LockedAttachmentsRow';
import StorageNotice from '@/pages/Transactions/components/Attachments/StorageNotice';
import { useAuth } from '@/providers/AuthProvider';

interface AttachmentsSectionProps {
  controller: AttachmentsController;
  transactionId?: string;
}

const AttachmentsSection = ({ controller, transactionId }: AttachmentsSectionProps) => {
  const { t } = useTranslation('transactions');
  const { user } = useAuth();
  const isSharedHousehold = useIsSharedHousehold();
  const [isContactOpen, openContact, closeContact] = useOpen();
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);

  const isPremium = user?.isPremium === true;
  const uploadedFiles = controller.items
    .filter(item => item.status === 'uploaded' && item.fileId)
    .map(item => ({ fileId: item.fileId as string, name: item.name, mime: item.mime }));

  const privacyKey = isSharedHousehold ? 'attachments.privacyShared' : 'attachments.privacy';

  return (
    <Column spacing={1}>
      {controller.items.map(item => (
        <AttachmentCard
          key={item.key}
          item={item}
          openPreview={() => setPreviewFileId(item.fileId ?? null)}
          removeItem={() => controller.removeItem(item.key)}
          retryItem={() => controller.retryItem(item.key)}
        />
      ))}
      {controller.canAddMore && isPremium && (
        <>
          <AttachmentSourceMenu addFiles={controller.addFiles} />
          <Typography variant="caption" color="text.secondary">
            {t('attachments.hint')} {t(privacyKey)}
          </Typography>
        </>
      )}
      {isPremium && <StorageNotice />}
      {!isPremium && <LockedAttachmentsRow contactUs={openContact} />}
      {isContactOpen && <FeedbackDialog isOpen={isContactOpen} closeDialog={closeContact} />}
      {previewFileId && transactionId && (
        <AttachmentPreviewDialog
          isOpen
          closeDialog={() => setPreviewFileId(null)}
          transactionId={transactionId}
          attachments={uploadedFiles}
          initialFileId={previewFileId}
        />
      )}
    </Column>
  );
};

export default AttachmentsSection;
