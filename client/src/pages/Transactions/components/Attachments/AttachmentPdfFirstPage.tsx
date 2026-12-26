import { Typography } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import AttachmentPreviewSkeleton from '@/pages/Transactions/components/Attachments/AttachmentPreviewSkeleton';
import { renderPdfFirstPage } from '@/utils/renderPdfFirstPage';

interface AttachmentPdfFirstPageProps {
  blob: Blob;
  name: string;
}

const AttachmentPdfFirstPage = ({ blob, name }: AttachmentPdfFirstPageProps) => {
  const { t } = useTranslation('transactions');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    let isCancelled = false;

    if (!canvas) {
      return undefined;
    }

    renderPdfFirstPage(blob, canvas)
      .then(() => !isCancelled && setStatus('ready'))
      .catch(() => !isCancelled && setStatus('failed'));

    return () => {
      isCancelled = true;
    };
  }, [blob]);

  if (status === 'failed') {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
        {t('attachments.preview.pdfUnavailable')}
      </Typography>
    );
  }

  return (
    <Column spacing={1}>
      {status === 'loading' && <AttachmentPreviewSkeleton mime={blob.type} />}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={name}
        style={{
          width: '100%',
          display: status === 'ready' ? 'block' : 'none',
          borderRadius: 4,
        }}
      />
      {status === 'ready' && (
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          {t('attachments.preview.firstPageOnly')}
        </Typography>
      )}
    </Column>
  );
};

export default AttachmentPdfFirstPage;
