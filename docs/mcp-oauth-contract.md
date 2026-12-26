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
Body `{ workspaceId: string; includeFiles?: boolean }` → `{ redirectUrl: string }`. Client does `window.location.assign(redirectUrl)`.

### POST /api/mcp/oauth/requests/:requestId/deny
No body → `{ redirectUrl: string }` (carries `error=access_denied`). Client navigates to it.

## What a connection may read

The user's choice is stored as scopes on the connection, and the server checks them on every request.

| Scope | Granted when | Opens |
|---|---|---|
| `mcp:read` | always | names, amounts, dates, balances, budgets, recurring payments, goals, investment totals |
| `mcp:details` | `includeFiles` was sent, true or false | comments, goal descriptions, who added a transaction and how, installments, cancelled payments, investment purchases, member names, how many files a transaction has |
| `mcp:files` | `includeFiles: true` | names of attached files and the `readFile` tool |

- Without `includeFiles` the approval came from an older screen that never mentioned the details, so
  only `mcp:read` is granted. Connections made before these scopes keep reading what they always did
  until the user connects again.
- Only `mcp:read` is advertised in `scopes_supported`: the approval screen decides the rest, never
  the client.
- Never shared: account numbers, card digits and billing days, member email addresses.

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
  access: { details: boolean; files: boolean };
}>
```
Only active (non-revoked) connections.

### DELETE /api/mcp/connections/:id
→ `{ revoked: true }`. Effective immediately.

### POST /api/mcp/connections/personal
Body `{ workspaceId: string; name: string; includeFiles?: boolean }` (name 1–50 chars) →
`{ connection: <same shape as list item>, token: string, mcpUrl: string }`.
The token is shown once and never retrievable again.
