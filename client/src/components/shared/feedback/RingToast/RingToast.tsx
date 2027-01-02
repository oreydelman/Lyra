import { useEffect, useState } from 'react';

import BudgetToast from '@/components/shared/feedback/RingToast/BudgetToast';
import MessageToast from '@/components/shared/feedback/RingToast/MessageToast';
import ToastLayer from '@/components/shared/feedback/RingToast/ToastLayer';
import { ToastContent, ToastTone } from '@/components/shared/feedback/RingToast/types';

interface RingToastProps {
  isOpen: boolean;
  toastKey: number;
  content: ToastContent;
  close: () => void;
}

const BUDGET_READING_MS = 5000;

const READING_MS: Record<ToastTone, number> = {
  success: 4000,
  info: 4000,
  warning: 8000,
  limit: 8000,
  error: 8000,
};

const getReadingTime = (content: ToastContent) =>
  'budget' in content ? BUDGET_READING_MS : READING_MS[content.tone];

const RingToast = ({ isOpen, toastKey, content, close }: RingToastProps) => {
  const [isHeld, setIsHeld] = useState(false);
  const isError = 'tone' in content && content.tone === 'error';

  useEffect(() => {
    if (!isOpen || isHeld) {
      return;
    }

    const reading = setTimeout(close, getReadingTime(content));

    return () => clearTimeout(reading);
  }, [isOpen, isHeld, toastKey]);

  // A toast that left under the finger never reports that it was let go.
  useEffect(() => setIsHeld(false), [isOpen, toastKey]);

  return (
    <ToastLayer
      isOpen={isOpen}
      toastKey={toastKey}
      place="message"
      role={isError ? 'alert' : 'status'}
      onFlickAway={close}
      onHoldChange={setIsHeld}
    >
      {'budget' in content ? <BudgetToast {...content} /> : <MessageToast {...content} />}
    </ToastLayer>
  );
};

export default RingToast;
