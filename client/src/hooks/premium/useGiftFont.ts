import { useEffect } from 'react';

const HEEBO_URL =
  'https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800&display=swap';

// Removed on close so the rest of the app keeps the Hebrew font it renders with today.
export const useGiftFont = () => {
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = HEEBO_URL;
    document.head.appendChild(link);

    return () => link.remove();
  }, []);
};
