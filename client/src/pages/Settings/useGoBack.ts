import { useNavigate } from 'react-router-dom';

export const useGoBack = (fallbackPath: string) => {
  const navigate = useNavigate();

  return () => {
    // The router counts its own history entries; 0 means the page was opened by its address.
    if (window.history.state?.idx > 0) {
      navigate(-1);

      return;
    }

    navigate(fallbackPath, { replace: true });
  };
};
