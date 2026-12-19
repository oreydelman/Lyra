import AddIcon from '@mui/icons-material/Add';
import { Collapse, Typography } from '@mui/material';
import { TextInput } from '@oreydelman/myui/inputs';
import { Column, Row } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AttachmentsController } from '@/pages/Transactions/components/Attachments/attachmentItems';
import AttachmentsSection from '@/pages/Transactions/components/Attachments/AttachmentsSection';

interface NoteAndFileSectionProps {
  attachments: AttachmentsController;
  attachmentsTransactionId?: string;
}

const NoteAndFileSection = ({ attachments, attachmentsTransactionId }: NoteAndFileSectionProps) => {
  const { t } = useTranslation('transactions');
  const { watch } = useFormContext();
  const noteValue = watch('note');
  const [isExpanded, setIsExpanded] = useState(() => !!noteValue || attachments.items.length > 0);

  const expandSection = () => setIsExpanded(true);

  return (
    <Column spacing={1.5}>
      {!isExpanded && (
        <Row
          alignItems="center"
          spacing={0.5}
          sx={{ cursor: 'pointer', width: 'fit-content' }}
          onClick={expandSection}
        >
          <AddIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {t('attachments.addNoteOrFile')}
          </Typography>
        </Row>
      )}
      <Collapse in={isExpanded} unmountOnExit>
        <Column spacing={1.5}>
          <TextInput
            name="note"
            placeholder={t('fields.notePlaceholder')}
            maxLength={200}
            multiline
            rows={1}
          />
          <AttachmentsSection controller={attachments} transactionId={attachmentsTransactionId} />
        </Column>
      </Collapse>
    </Column>
  );
};

export default NoteAndFileSection;
