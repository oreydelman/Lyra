import { useEffect, useRef } from 'react';

const isOwnEntry = () => window.history.state?.isBackStep === true;

// While mounted, the phone's back button goes one step back in here instead of leaving the page.
// goBack returns true as long as there is still something open to go back from.
export const useBackStep = (goBack: () => boolean) => {
  const latestGoBack = useRef(goBack);
  latestGoBack.current = goBack;

  useEffect(() => {
    const addEntry = () =>
      window.history.pushState({ ...window.history.state, isBackStep: true }, '');

    const stepBack = () => {
      if (isOwnEntry()) {
        return;
      }

      if (latestGoBack.current()) {
        addEntry();
      }
    };

    // Deferred, because React mounts twice in development and would leave a spare entry behind.
    const timer = window.setTimeout(addEntry);

    window.addEventListener('popstate', stepBack);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', stepBack);

      // Moving on to another page replaces the entry, and then there is nothing to take back.
      if (isOwnEntry()) {
        window.history.back();
      }
    };
  }, []);
};
