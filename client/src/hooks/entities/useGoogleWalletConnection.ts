import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getShortcutConnectionState, revokeShortcut } from '@/api/shortcut';

const QUERY_KEY = ['googleWalletConnection'];

export const useGoogleWalletConnection = () =>
  useQuery({ queryKey: QUERY_KEY, queryFn: getShortcutConnectionState });

export const useDisconnectGoogleWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: revokeShortcut,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
};
