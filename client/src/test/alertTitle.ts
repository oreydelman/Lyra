import { splitMessage } from '@/components/shared/feedback/RingToast/splitMessage';

/** The first line of a snackbar, which shows a message's sentences on separate lines. */
export const alertTitle = (message: string) => splitMessage(message).title;
