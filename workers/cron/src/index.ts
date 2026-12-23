interface Env {
  API_URL: string;
  CRON_SECRET: string;
}

interface JobSummary {
  usersProcessed: number;
  succeeded: number;
  failed: number;
  durationMs: number;
}

const TIMEOUT_MS = 5 * 60 * 1000;

const runRecurringTransactions = async ({ API_URL, CRON_SECRET }: Env): Promise<JobSummary> => {
  const response = await fetch(`${API_URL}/api/cron/recurring-transactions`, {
    method: 'POST',
    headers: { 'X-Cron-Secret': CRON_SECRET },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Recurring transactions job answered ${response.status}`);
  }

  const { data } = (await response.json()) as { data: JobSummary };

  return data;
};

export default {
  // Throwing is what marks the run as failed in Cloudflare.
  scheduled: async (_controller: unknown, env: Env) => {
    const { usersProcessed, succeeded, failed, durationMs } = await runRecurringTransactions(env);

    // Counts only: the response also lists user ids, which must not end up in Cloudflare's logs.
    console.log({ usersProcessed, succeeded, failed, durationMs });

    if (failed > 0) {
      throw new Error(`Recurring transactions job failed for ${failed} of ${usersProcessed} users`);
    }
  },
};
