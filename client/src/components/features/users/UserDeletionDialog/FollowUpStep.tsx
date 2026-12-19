import { Button, Chip, DialogActions, DialogContent, Typography, useTheme } from '@mui/material';
import { Column, Row } from '@oreydelman/myui/layout';
import { useTranslation } from 'react-i18next';

import HelpCard from './HelpCard';
import { getChipStyle } from './styles';
import { DELETION_SUB_REASONS, DeletionReason } from './types';

interface FollowUpStepProps {
  reason: DeletionReason;
  subReasons: string[];
  comment: string;
  wantsReply: boolean;
  onSubReasonsChange: (next: string[]) => void;
  onCommentChange: (next: string) => void;
  onWantsReplyChange: (next: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}

const FollowUpStep = ({
  reason,
  subReasons,
  comment,
  wantsReply,
  onSubReasonsChange,
  onCommentChange,
  onWantsReplyChange,
  onBack,
  onNext,
}: FollowUpStepProps) => {
  const { t } = useTranslation('user');
  const theme = useTheme();
  const options = DELETION_SUB_REASONS[reason];

  const toggleSubReason = (option: string) => {
    onSubReasonsChange(
      subReasons.includes(option) ? subReasons.filter(s => s !== option) : [...subReasons, option]
    );
  };

  return (
    <>
      <DialogContent sx={{ py: 1 }}>
        <Column spacing={2} sx={{ pt: 1 }}>
          {options.length > 0 && (
            <Column spacing={1}>
              <Typography variant="body2" color="text.secondary">
                {t(`deleteDialog.followUp.question.${reason}`)}
              </Typography>
              <Row spacing={1} useFlexGap flexWrap="wrap">
                {options.map(option => (
                  <Chip
                    key={option}
                    label={t(`deleteDialog.followUp.options.${reason}.${option}`)}
                    variant="outlined"
                    onClick={() => toggleSubReason(option)}
                    sx={getChipStyle(theme, subReasons.includes(option))}
                  />
                ))}
              </Row>
            </Column>
          )}
          <HelpCard
            reason={reason}
            comment={comment}
            wantsReply={wantsReply}
            onCommentChange={onCommentChange}
            onWantsReplyChange={onWantsReplyChange}
          />
        </Column>
      </DialogContent>
      <DialogActions>
        <Row spacing={1} sx={{ px: 2, pb: 1 }}>
          <Button variant="outlined" onClick={onBack}>
            {t('deleteDialog.back')}
          </Button>
          <Button variant="contained" onClick={onNext}>
            {t('deleteDialog.next')}
          </Button>
        </Row>
      </DialogActions>
    </>
  );
};

export default FollowUpStep;
