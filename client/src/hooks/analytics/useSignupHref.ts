import { SignupChannel } from '@lyra/shared';
import { useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';

import { addSignupSource } from '@/utils/signupSource';
import { detectVisitChannel } from '@/utils/visitChannel';

const subscribeToNothing = () => () => {};
const getPrerenderedChannel = (): SignupChannel => 'unknown';

/** Builds links to sign up and log in that say which page and which site the visitor came from. */
export const useSignupHref = () => {
  const { pathname } = useLocation();
  // The public pages are prerendered without a visitor, so the first render has to match that.
  const channel = useSyncExternalStore(
    subscribeToNothing,
    detectVisitChannel,
    getPrerenderedChannel
  );

  return (authPath: string) => addSignupSource(authPath, pathname, channel);
};
