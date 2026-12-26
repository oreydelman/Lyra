import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/constants/Routes';
import { buildAuthUrl } from '@/utils/authUrls';

export const useGuestNavigation = (returnTo: string) => {
  const navigate = useNavigate();

  return {
    openSignup: () => navigate(buildAuthUrl(ROUTES.SIGNUP_URL, returnTo)),
    openLogin: () => navigate(buildAuthUrl(ROUTES.LOGIN_URL, returnTo)),
  };
};
