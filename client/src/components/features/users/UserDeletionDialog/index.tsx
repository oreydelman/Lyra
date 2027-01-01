import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { AppDialog, type BaseDialogProps } from '@oreydelman/myui/dialogs';
import { useBackLayer } from '@oreydelman/myui/hooks';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/providers/AuthProvider';

import ConfirmStep from './ConfirmStep';
import DeletingStep from './DeletingStep';
import FeedbackStep from './FeedbackStep';
import FollowUpStep from './FollowUpStep';
import {
  DeletionFeedbackPayload,
  DeletionReason,
  DeletionStep,
} from './types';

export type { DeletionFeedbackPayload, DeletionReason } from './types';
export { DELETION_REASONS } from './types';

interface UserDeletionDialogProps extends BaseDialogProps {
  onConfirm: (feedback: DeletionFeedbackPayload) => void;
  isDeletionError: boolean;
  isDeletionSuccess: boolean;
  onDeletionComplete: () => void;
}

const UserDeletionDialog = ({
  isOpen,
  closeDialog,
  onConfirm,
  isDeletionError,
  isDeletionSuccess,
  onDeletionComplete,
}: UserDeletionDialogProps) => {
  const { t, i18n } = useTranslation('user');
  const [step, setStep] = useState<DeletionStep>('feedback');
  const [reason, setReason] = useState<DeletionReason | null>(null);
  const [subReasons, setSubReasons] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [wantsReply, setWantsReply] = useState(false);
  const { user } = useAuth();

  const locale: 'he' | 'en' = i18n.language.startsWith('he') ? 'he' : 'en';

  useEffect(() => {
    if (isDeletionError && step === 'deleting') {
      setStep('confirm');
    }
  }, [isDeletionError, step]);

  const shouldAskFollowUp =
    !!user?.hasCompletedOnboarding && reason !== null && reason !== 'just_testing';

  const resetAnswers = () => {
    setSubReasons([]);
    setComment('');
    setWantsReply(false);
  };

  const changeReason = (next: DeletionReason | null) => {
    setReason(next);
    setSubReasons([]);
  };

  const resetAndClose = () => {
    setStep('feedback');
    setReason(null);
    resetAnswers();
    closeDialog();
  };

  const returnToReason = () => setStep('feedback');
  const leaveConfirm = () => setStep(shouldAskFollowUp ? 'followUp' : 'feedback');

  useBackLayer(isOpen && step === 'followUp', returnToReason);
  useBackLayer(isOpen && step === 'confirm', leaveConfirm);

  const startDeletion = () => {
    setStep('deleting');
  };

  const fireDeletion = () => {
    const trimmedComment = comment.trim();
    const finalComment = trimmedComment ? trimmedComment : null;

    onConfirm({ reason, subReasons, comment: finalComment, wantsReply, locale });
  };

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={resetAndClose}
      title={t('deleteDialog.title')}
      titleIcon={WarningAmberRoundedIcon}
      forceDialog
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: '12px',
          paddingY: 1,
          paddingX: 1,
          height: 'fit-content',
          maxHeight: '90vh',
        },
      }}
    >
      {step === 'feedback' && (
        <FeedbackStep
          reason={reason}
          onReasonChange={changeReason}
          onCancel={resetAndClose}
          onNext={() => setStep(shouldAskFollowUp ? 'followUp' : 'confirm')}
        />
      )}
      {step === 'followUp' && reason && (
        <FollowUpStep
          reason={reason}
          subReasons={subReasons}
          comment={comment}
          wantsReply={wantsReply}
          onSubReasonsChange={setSubReasons}
          onCommentChange={setComment}
          onWantsReplyChange={setWantsReply}
          onBack={returnToReason}
          onNext={() => setStep('confirm')}
        />
      )}
      {step === 'confirm' && (
        <ConfirmStep
          onBack={leaveConfirm}
          onConfirm={startDeletion}
        />
      )}
      {step === 'deleting' && (
        <DeletingStep
          onReachFinalize={fireDeletion}
          isComplete={isDeletionSuccess}
          onAnimationDone={onDeletionComplete}
        />
      )}
    </AppDialog>
  );
};

export default UserDeletionDialog;
