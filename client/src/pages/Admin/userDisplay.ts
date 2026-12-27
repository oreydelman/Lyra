import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);

  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  return (name[0] ?? '').toUpperCase();
};

export const formatDate = (iso: string | undefined): string => {
  if (!iso) {
    return '—';
  }

  return dayjs(iso).format('DD MMM YYYY');
};

export const formatShortDate = (iso: string): string => {
  const date = dayjs(iso);

  return date.format(date.isSame(dayjs(), 'year') ? 'D MMM' : 'D MMM YYYY');
};

export const formatRelative = (iso: string | undefined): string => {
  if (!iso) {
    return '—';
  }

  return dayjs(iso).fromNow();
};
