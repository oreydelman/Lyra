# Database Definition — Lyra

**Last reviewed:** 2026-05-16
**Owner:** Or
**Regulatory framework:** Israeli Privacy Protection Regulations (Data Security), 5777-2017, post-Amendment 13. Lyra is registered under the **basic security tier** (רמת אבטחה בסיסית).

This document defines the Lyra production database for the purposes of the data-security regulations referenced above. It is maintained alongside the codebase so it stays grounded in what the system actually does.

---

## 1. Controller identity

| Field | Value |
|-------|-------|
| Controller | Or Eydelman, individual operator |
| Country | Israel |
| Capacity | Sole proprietor — Lyra is operated as an early-stage independent product. There are no employees, contractors, or co-controllers. |
| Contact | orharush24@gmail.com |

---

## 2. Database identity and purpose

| Field | Value |
|-------|-------|
| Database name | `lyra` (single logical database on a MongoDB Atlas cluster) |
| Cluster | MongoDB Atlas, free shared-tier cluster |
| Region | EU (`eu-central-1`, Frankfurt, Germany) |
| Purpose | Personal-finance tracking — store user-entered income, expenses, transfers, budgets, goals, recurring templates, and the authentication record required to bind that data to a user account. |
| Scope of processing | Operational use only. Data is not shared, sold, rented, or used for any secondary purpose (no model training, no marketing enrichment, no third-party analytics resale). |

---

## 3. Categories of data subjects

End users of the Lyra web application. Practical profile:

- Individuals aged 16 or older (enforced contractually via the Terms of Service; not technically verified).
- Primarily Israeli residents (Hebrew is the primary UI language; default display currency is ILS), but the application is reachable globally and may have non-Israeli users.
- Each data subject is an account holder. There are no "data subject by association" categories — Lyra does not store information about third parties (e.g., people the user owes money to).

Lyra does not knowingly collect data from anyone under 16.

---

## 4. Categories of data stored

All data is held in MongoDB collections. The list below reflects the actual Mongoose models in `Lyra/server/src/models/`.

### 4.1 Account / identity data (collection: `users`)

Sourced from Google OAuth and from in-app actions. Fields on the `User` model:

- `email` (from Google)
- `name` (from Google)
- `picture` (URL to Google-hosted avatar, optional)
- `role` (enum: `USER` / admin role — admin role is held only by the controller)
- `providers[]` — array of `{ provider, providerId }`; currently `provider = "google"`, `providerId` is the Google `sub` claim
- `displayCurrency` (default `"ILS"`)
- `hasCompletedOnboarding`, `activatedAt`, `lastActiveAt`, `lastLoginAt`, `totalTransactions` — operational metadata
- `createdAt`, `updatedAt` — Mongoose timestamps

### 4.2 Consent record (collection: `users`, embedded fields)

Stored on the same `User` document. Used as proof of consent for Terms of Service and Privacy Policy acceptance:

- `acceptedTermsAt` (Date)
- `acceptedPrivacyAt` (Date)
- `consentVersion` (string — the policy version the user accepted; current value `2025-10-17`)
- `consentLocale` (`he` or `en`)
- `consentIp` — IP address **at the moment of consent acceptance only**
- `consentUserAgent` — browser user-agent **at the moment of consent acceptance only**
- `analyticsConsent` (enum: `pending` / `accepted` / `rejected`)
- `analyticsConsentUpdatedAt` (Date)

IP address and user-agent are not captured anywhere else in the application.

### 4.3 Financial data (manually entered by the user)

| Collection | Model | Contents |
|------------|-------|----------|
| `accounts` | `Account` | Bank/cash account names, balances (integer cents), institution, last-4 of account number, currency, checkpoint balance, date of the last bank-balance check (`lastVerifiedAt`) |
| `transactions` | `Transaction` | User-entered income, expense, and transfer records — name, note, amount (cents), date, category ref, payment-method ref, account refs |
| `recurringTemplates` | `RecurringTemplate` | Templates that auto-generate recurring transactions |
| `categories` | `Category` | User-defined and default categories — name, type (Income/Expense/Savings), color, icon |
| `payment_methods` | `PaymentMethod` | User payment methods — name, type, optional last-4 digits, billing day |
| `budgets` | `Budgets` | Monthly category limits — `{ year, month, categoryId, limit }` |
| `goals` | `Goal` | Savings goals — name, target amount, target date, expected return, status |

No banking credentials, no card PANs, no card CVVs, no full account numbers — only the last four digits (optional, user-entered) for the user's own reference.

### 4.4 Technical / operational data

| Collection | Model | Contents |
|------------|-------|----------|
| `user_activity_events` | `UserActivityEvent` | Sign-in events — `userId`, denormalized `userName`, `type: "LOGIN"`, `occurredAt`. Used for security audit. On user deletion, `userId` is set to `null` and `userName` to `""` — the row remains for aggregate metrics but is no longer linked to a person. |
| `analytics_events` | `AnalyticsEvent` | Product-usage events (e.g., `transaction_created`, `goal_created`). Each event stores `event`, `userId`, `userName`, `userAvatar`, `subjectId` and `createdAt`. `subjectId` says what the event is about when the name alone doesn't: which announcement was opened, the share method, and for the failure events below a fixed value or a cleaned page. Failure events: `import_failed` (`subjectId` is one fixed reason: `wrong_type_pdf`, `wrong_type_xls`, `wrong_type_other`, `too_big`, `columns_not_recognized`, `mixed_formats`, `no_rows`, `could_not_read`, `save_failed`, `unknown`; never the file name, column names, amounts or any file content), `first_transaction_started` (`subjectId` is `transaction_form` or `import_page`; at most once per user), `app_crashed` (`subjectId` is the page path with ids replaced by `:id`, then a short error description cut to 150 characters with numbers, emails and Hebrew text removed). Yearly wrap: `year_wrap_opened`, `year_wrap_finished`, `year_wrap_picture_taken` (`subjectId` is `bell` or `banner`). Recorded only for users with `analyticsConsent = "accepted"`, except `year_wrap_public`: an anonymous count of one step on the public yearly wrap page, with only the step in `subjectId` and the hour in `createdAt`, and no user, name, IP or device id, and `signup_step`: the same kind of count for the sign-up and login pages, with `step:source:channel` in `subjectId` (all from fixed lists: the step, the Lyra page and the kind of site the visitor came from) and only the day in `createdAt`. On user deletion, `userId`, `userName` and `userAvatar` are cleared from all matching rows. |
| `deletion_feedback` | `DeletionFeedback` | Anonymous post-deletion survey — `reason`, `comment`, `transactionCount`, `daysSinceSignup`, `hadCompletedOnboarding`, `locale`. Contains **no userId** and no identifying fields. |
| `debugSnapshots` | `DebugSnapshot` | Diagnostic snapshots created on demand during recurring-template generation debugging — references to user account balances and template state. Operational only. |

### 4.5 Data Lyra does **not** store

- Passwords (Google OAuth is the only authentication method).
- Bank login credentials, open-banking tokens, or any data fetched from financial institutions — Lyra has no integration with banks.
- Payment card primary account numbers (PANs), expiry dates, or CVVs.
- General-purpose IP-address logs or request logs containing user IPs.
- Browsing history, location, contacts, device identifiers, or any data outside the categories above.

---

## 5. Data sources

| Source | What enters the database |
|--------|--------------------------|
| User input (web form) | All financial data — every transaction, account, category, budget, goal, recurring template is manually typed by the user. |
| Google OAuth | Account creation — `email`, `name`, `picture`, Google `sub`. Lyra calls Google's token-verification endpoint via `google-auth-library`; no Google API beyond ID-token verification is used. |
| CSV import (transient) | The user can upload a CSV of transactions. The file is parsed in-process and the resulting transaction documents are inserted into `transactions`. The original CSV file is **not stored** — Lyra has no file storage subsystem (no S3, no Vercel Blob). |
| Consent ceremony | At the moment the user accepts the Terms + Privacy Policy, the request IP and User-Agent are captured by the consent endpoint and stored on the `User` document (see §4.2). |

Lyra does not enrich, purchase, or import user data from any other source.

---

## 6. Storage location

- **Primary store:** MongoDB Atlas, shared-tier cluster `lyra`, region `eu-central-1` (Frankfurt, Germany).
- **Attached files:** Cloudflare R2, EU location. Encrypted at rest by the provider. Each account is limited to 500 MB.
- **At-rest encryption:** enabled by default on MongoDB Atlas (AES-256, provider-managed keys).
- **Backups:** see `security-procedure.md` §6. The free-tier cluster does not include continuous backups; an upgrade to a paid tier with automated backups is planned.
- **Application servers:** stateless. The Express backend on Render and the React frontend on Vercel hold no persistent data — they read from and write to Atlas.

---

## 7. Retention periods

| Data | Retention |
|------|-----------|
| Active user account + all linked financial data (accounts, transactions, categories, payment methods, budgets, goals, recurring templates) | Retained for as long as the user account exists. |
| Financial collections post-deletion (accounts, transactions, categories, payment methods, budgets, goals, recurring templates, debug snapshots) | **Hard-deleted** from MongoDB within 30 days of in-app account deletion. The deletion cascade is synchronous; the 30-day window covers backup rotation. See `security-procedure.md` §10. |
| `user_activity_events` and `analytics_events` post-deletion | **Anonymized, not deleted.** `user_activity_events`: `userId` set to `null` and `userName` cleared. `analytics_events`: `userName` and `userAvatar` cleared. Rows retain only event type, timestamp, and (for analytics) the event name — enough for aggregate metrics, no link to a person. |
| `consentIp` / `consentUserAgent` | Same lifecycle as the user account — deleted with the user. |
| `user_activity_events` (sign-in events) | Retained for **7 years** via TTL index on `occurredAt` (aligns with Amendment 13's extended civil statute of limitations). On user deletion, rows are anonymized rather than deleted (see row above). |
| `analytics_events` | Retained for **12 months** via TTL index on `createdAt`, matching the Privacy Policy commitment. On user deletion, `userName` and `userAvatar` are scrubbed from matching rows (see row above). |
| `deletion_feedback` | Retained indefinitely. Contains no identifying fields. |
| `debugSnapshots` | Retained until manually purged. Operational only. |

---

## 8. Cross-border transfer

- The database resides in Germany (EU member state), under GDPR jurisdiction.
- Transfer from Israel (controller location) to Germany is permitted under §36(1)(2) of the Israeli Privacy Protection Regulations: Germany is on the EU adequacy list for data-protection purposes.
- Application requests originate from Render (US region — see §9) and Vercel (global edge); these are processing locations, not storage locations. Atlas connections are TLS-encrypted.

---

## 9. Processors and subprocessors

| Vendor | Role | Jurisdiction | Data processed |
|--------|------|--------------|----------------|
| MongoDB Atlas (MongoDB, Inc.) | Database hosting (primary processor) | Germany (storage); US (corporate) | All collections listed in §4. DPA in place via Atlas terms. |
| Vercel Inc. | Frontend hosting + edge CDN + Vercel Analytics (only if user opted in) | US (corporate); global edge network | Static assets, page-view metadata when consented. No application database access. |
| Render Inc. | Backend (Node.js/Express) hosting | US (Oregon — Render free-tier default) | Stateless request processing. Holds JWT signing secret and Atlas connection string in environment variables. |
| Cloudflare, Inc. | Storage of attached files (R2) | European Union (bucket location); US (corporate) | Files premium users attach to transactions. Keys are random file ids; names stay in the database. |
| Google LLC | OAuth identity provider (ID-token verification) | US / global | OAuth `sub`, email, name, profile picture URL. Google does not receive any financial data. |
| Resend (Resend, Inc.) | Transactional email — only used to deliver in-app feedback to the controller | US | Feedback subject + body when a user submits feedback. No bulk email, no marketing. |
| Google (Gemini API) | LLM provider for the in-app chat assistant | US / global | User chat messages + Lyra-tool-formatted financial summaries sent at the user's explicit request. Subject to Google's API terms. |

There are no sub-subprocessors beyond what these vendors disclose in their own terms.

### Data Processing Agreements

| Subprocessor | Role | DPA |
|---|---|---|
| MongoDB Atlas | Database (EU/Frankfurt) | https://www.mongodb.com/legal/dpa |
| Vercel | Frontend hosting | https://vercel.com/legal/dpa |
| Render | Backend hosting | https://render.com/dpa |
| Cloudflare | File storage (R2) | https://www.cloudflare.com/cloudflare-customer-dpa/ |
| Resend | Email | https://resend.com/legal/dpa |
| Google (OAuth + Gemini) | Auth + AI | https://cloud.google.com/terms/data-processing-addendum |

---

## 10. Access controls

- **Administrative database access:** only the controller (Or). MongoDB Atlas account is the single admin; no other Atlas users exist.
- **Application-level admin role:** the `users.role` field can be `admin`. In production, only the controller's account holds this role. The role gates `/api/admin/*` routes via `requireAdmin` middleware.
- **Production secrets** (Atlas connection string, JWT signing key, Gemini key, Resend key) live only in the Render environment-variable store and in the controller's local `.env` files. They are not committed to git (see `security-procedure.md` §2 for the current gap on this).
- **No third-party operational access.** No on-call vendor, no managed-services provider, no contractor has access to the database.

---

## 11. Data-subject rights mechanisms

| Right | Mechanism |
|-------|-----------|
| Right of access | The application UI itself is the access mechanism — the user sees their full dataset on every page. A machine-readable JSON export is also available via `GET /api/users/me/export` (UI: Settings → Privacy & Data → Download my data). |
| Right to rectify | In-app editing on every record (transactions, accounts, categories, budgets, goals, etc.). |
| Right to erase | In-app account deletion (Settings → Privacy & Data → Delete Account). Triggers `deleteUserCompletely` in `userService.ts`. |
| Right to restrict processing | Analytics consent toggle in Settings → Privacy & Data. Setting it to `rejected` immediately stops new analytics events and pauses Vercel Analytics injection. |
| Right to portability | Available via `GET /api/users/me/export` (JSON). UI: Settings → Privacy & Data → Download my data. Returns user profile + accounts, categories, payment methods, transactions, recurring templates, budgets, and goals; export schema versioned as `exportVersion: "1.0"`. |
| Right to object | Same toggle as above for analytics. For all other processing, the user can delete the account. |
| Contact channel | orharush24@gmail.com — replies handled by the controller within a reasonable time (target: 14 days). |

---

## 12. Planned changes (compliance gaps tracked here)

These items are disclosed for transparency. None affect the regulatory tier (basic security) but they should be closed in the near term:

1. **Atlas paid tier** — migrate from M0 (shared, no automated backups) to M2 or higher for continuous backups and audit logging.
2. **Remove live secrets from `.env.claude`** — the local file currently in the repo working tree contains real production credentials; rotate and store only in Render's vault.

### Shipped 2026-05-16 (kept here for historical context)

- ~~**AnalyticsEvent TTL index**~~ — 365-day TTL on `createdAt` deployed; aligned with the 12-month Privacy Policy commitment.
- ~~**UserActivityEvent TTL index**~~ — 7-year TTL on `occurredAt` deployed (Amendment 13 statute-of-limitations window).
- ~~**Extend deletion cascade**~~ — `deleteUserCompletely` now also hard-deletes `goals`, `recurringTemplates`, and `debugSnapshots`, and anonymizes `user_activity_events` and `analytics_events`.
- ~~**Section 11 collection notices**~~ — added at the CSV import dropzone and the analytics-consent toggle helper in Settings → Privacy & Data. Google OAuth login already carried a sufficient notice.
- ~~**Data-export endpoint**~~ — `GET /api/users/me/export` ships a versioned JSON portability export; UI in Settings → Privacy & Data.
