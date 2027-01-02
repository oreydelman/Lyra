import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  getCountdownArcStyle,
  getToastButtonStyle,
  ToastPlace,
} from '@/components/shared/feedback/RingToast/styles';
import ToastCard from '@/components/shared/feedback/RingToast/ToastCard';
import ToastGlyph from '@/components/shared/feedback/RingToast/ToastGlyph';
import ToastLayer from '@/components/shared/feedback/RingToast/ToastLayer';
import ToastMark from '@/components/shared/feedback/RingToast/ToastMark';
import ToastRing, { TOAST_CIRCLE } from '@/components/shared/feedback/RingToast/ToastRing';
import { ToastSubject } from '@/components/shared/feedback/RingToast/types';

interface UndoToastProps extends ToastSubject {
  isOpen: boolean;
  // Identifies the action, so a new one restarts the countdown.
  actionKey?: string;
  title: string;
  place?: Extract<ToastPlace, 'action' | 'top'>;
  onUndo: () => void;
  onExpire: () => void;
}

const UNDO_MS = 5000;

const UndoToast = ({
  isOpen,
  actionKey,
  title,
  detail,
  icon,
  color = 'text.secondary',
  place = 'action',
  onUndo,
  onExpire,
}: UndoToastProps) => {
  const { t } = useTranslation('common');

  return (
    <ToastLayer isOpen={isOpen} toastKey={actionKey ?? title} place={place}>
      <ToastCard
        ring={
          <ToastRing
            arc={
              <Box
                component="circle"
                data-testid="undo-countdown"
                {...TOAST_CIRCLE}
                onAnimationEnd={onExpire}
                sx={getCountdownArcStyle(UNDO_MS)}
              />
            }
          >
            {icon ? (
              <ToastGlyph icon={icon} color={color} />
            ) : (
              <ToastMark name="check" color={color} />
            )}
          </ToastRing>
        }
        title={title}
        detail={detail}
        action={
          <Button variant="text" onClick={onUndo} sx={getToastButtonStyle()}>
            {t('buttons.undo')}
          </Button>
        }
      />
    </ToastLayer>
  );
};

export default UndoToast;
