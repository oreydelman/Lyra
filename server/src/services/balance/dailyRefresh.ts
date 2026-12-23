import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);

interface DailyRefresh {
  day: string;
  done: Promise<void>;
}

// In memory because the API runs as one instance: a restart only costs one more calculation per
// workspace. With several instances, marking balances stale would have to reach all of them.
const refreshByWorkspace = new Map<string, DailyRefresh>();

// Days start at 21:00 UTC all year: midnight in Israel in summer, 23:00 in winter.
export const balanceNow = () => dayjs.utc().add(3, 'hours').toDate();

const today = () => dayjs.utc(balanceNow()).format('YYYY-MM-DD');

export const isRefreshedToday = (workspaceId: string) =>
  refreshByWorkspace.get(workspaceId)?.day === today();

// Requests that arrive together share the running refresh instead of starting their own.
export const refreshOncePerDay = (workspaceId: string, refresh: () => Promise<void>) => {
  const latest = refreshByWorkspace.get(workspaceId);

  if (latest?.day === today()) {
    return latest.done;
  }

  const done = refresh();
  refreshByWorkspace.set(workspaceId, { day: today(), done });

  return done;
};

// For any change that moves money without recalculating the balance itself.
export const markBalancesStale = (workspaceId: string) => {
  refreshByWorkspace.delete(workspaceId);
};
