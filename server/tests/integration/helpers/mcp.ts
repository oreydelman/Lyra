import request from 'supertest';
import { expect } from 'vitest';

import app from '../../../src/app';
import { bearer } from '../../helpers/tokens';
import { asUser } from './api';

export const connectClaude = async (
  userId: string,
  workspaceId: string,
  choice: { includeFiles?: boolean }
) => {
  const created = await asUser(userId).post('/api/mcp/connections/personal', {
    workspaceId,
    name: 'Test',
    ...choice,
  });

  expect(created.status).toBe(201);

  return created.body.data.token as string;
};

export const requestTool = (token: string, name: string, args: Record<string, unknown>) =>
  request(app)
    .post('/mcp')
    .set('Accept', 'application/json, text/event-stream')
    .set('Authorization', bearer(token))
    .send({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });

// The server may answer as an event stream, whose data line holds the same JSON.
export const callTool = async (token: string, name: string, args: Record<string, unknown>) => {
  const res = await requestTool(token, name, args);
  const line = res.text.split('\n').find(text => text.startsWith('data:'));

  return JSON.parse(line ? line.slice('data:'.length) : res.text).result;
};
