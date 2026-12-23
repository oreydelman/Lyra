# Cron job

One scheduled job runs every night: **recurring transactions**.

| What | Value |
|---|---|
| Trigger | Cloudflare Worker `lyra-cron` (`workers/cron`), daily at 00:10 UTC (02:10 in Israel, 03:10 in summer) |
| Calls | `POST /api/cron/recurring-transactions` with the `X-Cron-Secret` header |
| Runs | `runRecurringTransactionsJob` (`server/src/jobs/recurringTransactionsJob.ts`): `generatePendingTransactions` for every user with an active template |

The trigger is external because Render's free tier can stop the API process when it has no requests, so a scheduler inside the API could miss a night.

There is no nightly balance job. See [Balances](#balances-are-refreshed-when-read).

## The Worker

- It fails the run (red in Cloudflare, listed under Issues) when the API doesn't answer 200 or when the job failed for any user.
- It logs counts only. The API's response also lists user ids, which must stay out of Cloudflare's logs.
- It has no public URL.
- It runs in Lyra's own Cloudflare account (the one with the `lyra-attachments` bucket), pinned by `account_id`.
- It doesn't retry. `generatePendingTransactions` continues from each template's `lastGeneratedDate`, so a missed night is made up by the next one.
- Merging to `main` does not deploy it. After changing it, deploy from the repository root.

Log in once to Lyra's account as a separate profile, then deploy with it. `CRON_SECRET` is the same value the API has in Render, and only needs setting again when it changes there:

```powershell
npx wrangler@4 auth create lyra
npx wrangler@4 deploy --config workers/cron/wrangler.jsonc --profile lyra
npx wrangler@4 secret put CRON_SECRET --config workers/cron/wrangler.jsonc --profile lyra
```

Never let two schedulers call the job at the same moment. The duplicate check below reads before it writes, so two simultaneous runs could both insert the same month.

## Why the job is load-bearing

Logging in does not create recurring transactions, and sessions last 90 days. The job is what turns a template into real transactions month by month. `generatePendingTransactions` otherwise runs only when a series is created, split or cancelled, and from the admin debug tool.

`transactionService.findAll` adds virtual rows for months that haven't been generated yet. Code that reads transactions directly doesn't see those, so it under-reports until the job has run:

- `balanceService` (balances)
- `monthlyReportService.getEligibility`
- `goalService` (goal progress)

## Balances are refreshed when read

`Account.balance` is a stored number that acts as a cache. It goes out of date in two ways:

1. **A new day.** A scheduled transaction or a card's billing day arrives without anything being written. The first read of each day (days start at 21:00 UTC) recalculates all of the workspace's accounts. Later reads that day use the stored number.
2. **A change to transactions or cards.** The write either recalculates the balance itself (`syncBalancesFor`, `syncAllAccountsForWorkspace`) or calls `markBalancesStale`, which makes the next read recalculate.

Rules to keep:

- Read accounts through `findAccountsWithFreshBalances` or `refreshBalances`, not `accountRepository` directly, whenever the balance is used.
- Read-only callers (the AI connector) use `findAccountsWithoutSaving`.
- New code that inserts, moves or deletes transactions, or changes a billing day, must recalculate or call `markBalancesStale`.
- "Already refreshed today" is kept in memory (`server/src/services/balance/dailyRefresh.ts`). That is correct for one API instance only.

## Materialize-on-edit

When the user edits a future recurring transaction and saves "this transaction only", `materializeOccurrence` stores it as a real row. Two rules to keep:

1. **It must not touch `lastGeneratedDate`.** The job continues from that date, so moving it forward would silently skip the months in between.
2. **Keep the duplicate check in `generatePendingTransactions`** (`findOneByTemplateAndMonth`). It is the only thing that stops the job from adding a month that was already materialized; there is no unique index behind it.
