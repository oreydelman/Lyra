import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useApiMutation } from '@/hooks/useApiMutation';
import { NotificationDto } from '@/types/Notification';

const isSavedAs = (id: string, notification: NotificationDto) =>
  notification.type === 'announcement'
    ? notification.data.announcementId === id
    : notification.id === id;

const withAnnouncementSeen = (notifications: NotificationDto[], announcementId: string) =>
  notifications.map(notification =>
    notification.type !== 'billApproval' && isSavedAs(announcementId, notification)
      ? ({ ...notification, data: { ...notification.data, isSeen: true } } as NotificationDto)
      : notification
  );

export const useMarkAnnouncementSeen = () => {
  const queryClient = useQueryClient();

  const showAsSeen = (announcementId: string) =>
    queryClient.setQueryData<ApiResponse<NotificationDto[]>>(queryKeys.notifications(), current =>
      current ? { ...current, data: withAnnouncementSeen(current.data, announcementId) } : current
    );

  const { mutate } = useApiMutation<unknown, string>({
    method: 'post',
    buildUrl: API_ROUTES.ANNOUNCEMENT_SEEN,
    options: {
      onMutate: showAsSeen,
      onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications() }),
    },
  });

  return mutate;
};
