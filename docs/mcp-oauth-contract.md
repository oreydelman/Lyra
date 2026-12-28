# MCP OAuth — API contract (web app ↔ server)

All `/api/*` routes below use the normal web session (`authMiddleware`, Bearer web JWT) and the
standard `ApiResponse` envelope `{ success, data }`.

## Consent (OAuth authorize → web app)

The server's `/authorize` redirects the browser to:

`${APP_URL}/oauth/consent?request=<requestId>`

### GET /api/mcp/oauth/requests/:requestId
```ts
{
  requestId: string;
  clientName: string;        // from dynamic client registration, may be "Unknown app"
  redirectHost: string;      // e.g. "claude.ai" — show it so the user sees where they're sent
  scopes: string[];          // ["mcp:read"]
  expiresAt: string;         // ISO
  workspaces: Array<{ id: string; name: string; type: 'personal' | 'shared'; isActive: boolean }>;
}
```
404 when expired/unknown/already used.

### POST /api/mcp/oauth/requests/:requestId/approve
Body `{ workspaceId: string; includeFiles?: boolean; allowCategoryEditing?: boolean }` →
`{ redirectUrl: string }`. Client does `window.location.assign(redirectUrl)`.

### POST /api/mcp/oauth/requests/:requestId/deny
No body → `{ redirectUrl: string }` (carries `error=access_denied`). Client navigates to it.

## What a connection may do

The user's choice is stored as scopes on the connection, and the server checks them on every request.

| Scope | Granted when | Opens |
|---|---|---|
| `mcp:read` | always | names, amounts, dates, balances, budgets, recurring payments, goals, investment totals |
| `mcp:details` | `includeFiles` was sent, true or false | comments, goal descriptions, who added a transaction and how, installments, cancelled payments, investment purchases, member names, how many files a transaction has |
| `mcp:files` | `includeFiles: true` | names of attached files and the `readFile` tool |
| `mcp:categories` | `allowCategoryEditing: true`, or the switch in Settings | changing the category of expenses, and nothing else |

- Without `includeFiles` the approval came from an older screen that never mentioned the details, so
  only `mcp:read` is granted. Connections made before these scopes keep reading what they always did
  until the user connects again.
- Only `mcp:read` is advertised in `scopes_supported`: the approval screen decides the rest, never
  the client.
- Never shared: account numbers, card digits and billing days, member email addresses.

### Changing categories

The only thing an assistant can change is the category of an expense. Off by default, on the approval
screen and on every new connection. A personal token never gets it, whatever its record says.

| Tool | Does |
|---|---|
| `listCategories` | every category with id, type and umbrella. Also for personal tokens |
| `previewCategoryChanges` | checks up to 50 expenses, stores the list for an hour and returns a `previewId`. One bad item and nothing is stored |
| `saveCategoryChanges` | applies exactly that list, all or nothing, and only once. The `batchId` is the same id |
| `undoCategoryChanges` | puts the old categories back, for a batch of the same person in the same household |

- **Where the limit lives.** Every MCP request runs in `readOnlyGuard`, which blocks database writes at
  the driver. `categoryEditor` is the only door that opens it: it reads the switch and the membership
  on that request, then lets through only what `writePermits` recognizes. A permit sees the raw write
  and accepts one record by id, in the connected household, of type `Expense`, that changes the
  category alone. A new kind of write needs a permit of its own.
- **Targets.** An id or the exact full name (`Umbrella · Sub`). Anything ambiguous returns the options.
  Savings are closed in both directions, because they feed goals.
- **Recurring.** One saved payment by default. `includeFuturePayments` changes the template, and with
  it every payment that isn't saved yet.
- **Edits in between.** A preview remembers `updatedAt` of each expense. Any later edit or delete fails
  the whole save.
- **Undo** skips an expense that was deleted or whose category changed again, and says which.
- **Connecting again.** Claude registers as a new app each time, so approving it turns editing off on
  the person's earlier connection of the same app (same name and redirect host).
- **Limits.** 500 changed expenses a day and 100 open previews for each connection.

Batches live in `mcp_category_batches`: an hour as a preview, a year once saved, then a TTL index
deletes them. They go with the household. When a person deletes their account, their batches stay
without a name. Each save and undo is also an audit event with a count and no names.

### How files are read

Claude's apps drop PDF files that a tool returns and cut answers at about 150,000 characters, so
`readFile` answers with text or a small copy instead of the file itself.

- PDF with text: the text of up to 30 pages, then `nextPage`. Scanned page: one page at a time as a
  JPEG.
- Photo over 100 KB: an upright, reduced JPEG of at most 100 KB. A long receipt comes as several cuts
  within the same limit.
- Refused with a plain message: password-protected or damaged files, photos over 24 megapixels and
  scans over 13 megapixels per page.
- Conversion runs in a process of its own, one file at a time, for up to 120 seconds. It needs about
  250 MB at its peak, which the app's own process should not hold.

## Connected apps (Settings)

### GET /api/mcp/connections
```ts
Array<{
  id: string;
  name: string;              // client name, or the user's label for personal tokens
  kind: 'oauth' | 'personal';
  workspaceId: string;
  workspaceName: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;  // personal tokens only
  access: { details: boolean; files: boolean; categories: boolean };
  mayNeedReconnect: boolean; // older than the category tools, so the app may not list them yet
}>
```
Only active (non-revoked) connections.

### DELETE /api/mcp/connections/:id
→ `{ revoked: true }`. Effective immediately.

### PUT /api/mcp/connections/:id/category-editing
Body `{ isAllowed: boolean }` → the connection. Only the person's own app connections. 400 for a
personal token. Counts from the next request.

### GET /api/mcp/category-batches?skip=0
→ `{ batches, hasMore }`: what assistants changed in the active household, five at a time, newest
first. Any member sees it.
```ts
{
  id: string;
  appName: string;
  userName: string;          // "__anonymous__" once the person left or deleted their account
  savedAt: string;
  undoneAt: string | null;
  changes: Array<{
    name: string;
    date: string | null;
    isFuturePayments: boolean;
    from: string | null;     // null: had no category
    to: string;
    skipReason: 'changedAgain' | 'deleted' | 'rebuilt' | 'oldCategoryDeleted' | null;
  }>;
}
```

### POST /api/mcp/category-batches/:id/undo
No body → the batch. Any member, also after the app was disconnected or its switch turned off.

### POST /api/mcp/connections/personal
Body `{ workspaceId: string; name: string; includeFiles?: boolean }` (name 1–50 chars) →
`{ connection: <same shape as list item>, token: string, mcpUrl: string }`.
The token is shown once and never retrievable again.
