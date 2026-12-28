import crypto from 'node:crypto';

import { API_URL, postJson } from './stack';

const REDIRECT_URI = 'https://claude.ai/api/mcp/auth_callback';
// The stack leaves the public address of the MCP server at its default.
const RESOURCE = 'http://localhost:5000/mcp';

/** Everything Claude does before a person sees Lyra's approval screen. */
export const startConnecting = async () => {
  const client = await postJson('/register', {
    client_name: 'Claude',
    redirect_uris: [REDIRECT_URI],
    token_endpoint_auth_method: 'none',
  });
  const clientId = client.body.client_id as string;
  const verifier = crypto.randomBytes(32).toString('base64url');
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
    resource: RESOURCE,
  });
  const res = await fetch(`${API_URL}/authorize?${query}`, { redirect: 'manual' });
  const consent = new URL(res.headers.get('location')!);

  return { clientId, verifier, consentPath: `${consent.pathname}${consent.search}` };
};

export const finishConnecting = async (
  { clientId, verifier }: { clientId: string; verifier: string },
  code: string
) => {
  const res = await fetch(`${API_URL}/token`, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: clientId,
      code,
      code_verifier: verifier,
      redirect_uri: REDIRECT_URI,
      resource: RESOURCE,
    }),
  });

  return ((await res.json()) as { access_token: string }).access_token;
};

export const callTool = async (token: string, name: string, args: object) => {
  const res = await fetch(`${API_URL}/mcp`, {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  });
  const text = await res.text();
  const line = text.split('\n').find(row => row.startsWith('data:'));

  return JSON.parse(line ? line.slice('data:'.length) : text).result as {
    isError?: boolean;
    content: { text: string }[];
    structuredContent: Record<string, never> & { previewId: string; batchId: string };
  };
};
