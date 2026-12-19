import { Button, FormControlLabel, Switch, TextField, Typography, useTheme } from '@mui/material';
import { Column } from '@oreydelman/myui/layout';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getHelpCardStyle } from './styles';
import { DeletionReason } from './types';

interface HelpCardProps {
  reason: DeletionReason;
  comment: string;
  wantsReply: boolean;
  onCommentChange: (next: string) => void;
  onWantsReplyChange: (next: boolean) => void;
}

const HelpCard = ({
  reason,
  comment,
  wantsReply,
  onCommentChange,
  onWantsReplyChange,
}: HelpCardProps) => {
  const { t } = useTranslation('user');
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(comment.length > 0);

  return (
    <Column spacing={1} sx={getHelpCardStyle(theme)}>
      <Typography variant="body2" fontWeight={600}>
        {t(`deleteDialog.followUp.helpCard.${reason}`)}
      </Typography>
      {isOpen ? (
        <Column spacing={1}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            variant="filled"
            value={comment}
            autoFocus
            placeholder={t('deleteDialog.feedback.commentPlaceholder')}
            onChange={e => onCommentChange(e.target.value)}
            slotProps={{ htmlInput: { maxLength: 500 } }}
            sx={{ '& .MuiInputBase-root': { height: 'auto', alignItems: 'flex-start' } }}
          />
          <FormControlLabel
            control={
              <Switch
                size="small"
                checked={wantsReply}
                onChange={e => onWantsReplyChange(e.target.checked)}
              />
            }
            label={
              <Typography variant="body2">{t('deleteDialog.followUp.replyToMyEmail')}</Typography>
            }
          />
        </Column>
      ) : (
        <Button
          size="small"
          variant="text"
          onClick={() => setIsOpen(true)}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('deleteDialog.followUp.writeToUs')}
        </Button>
      )}
    </Column>
  );
};

export default HelpCard;
