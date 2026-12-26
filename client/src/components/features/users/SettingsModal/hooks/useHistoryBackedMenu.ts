import { useLocation, useNavigate } from 'react-router-dom';

// The open menu is a history entry of its own, so the phone's back button closes it
// without leaving the page.
export const useHistoryBackedMenu = (name: string) => {
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const isOpen = state?.openMenu === name;

  const openMenu = () => {
    if (!isOpen) {
      navigate({ pathname, search, hash }, { state: { ...state, openMenu: name } });
    }
  };

  const closeMenu = () => {
    if (isOpen) {
      navigate(-1);
    }
  };

  return { isOpen, openMenu, closeMenu };
};
