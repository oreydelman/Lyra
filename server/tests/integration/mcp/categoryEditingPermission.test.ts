import crypto from 'crypto';
import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../../../src/app';
import { MCP_CONFIG } from '../../../src/config/mcp';
import McpAuditEvent from '../../../src/models/McpAuditEvent';
import McpConnection from '../../../src/models/McpConnection';
import { bearer } from '../../helpers/tokens';
import { asUser } from '../helpers/api';
import { createCategory, createWorld, World } from '../helpers/factories';
import { callTool, connectClaude } from '../helpers/mcp';
import {
  categoryOf,
  connectApp,
  preview,
  previewAndSave,
  seedExpense,
} from '../helpers/mcpEditing';

const RESOURCE = 'http://localhost:5000/mcp';
const EDITING_TOOLS = ['previewCategoryChanges', 'saveCategoryChanges', 'undoCategoryChanges'];

interface ConnectOptions {
  choice?: Record<string, unknown>;
  redirectUri?: string;
  name?: string;
  scope?: string;
}

// The whole way an app takes: it registers, the person approves, and it gets a token.
const connect = async (
  world: World,
  {
    choice = {},
    redirectUri = 'https://claude.ai/api/mcp/auth_callback',
    name = 'Claude',
    scope,
  }: ConnectOptions = {}
) => {
  const client = await request(app)
    .post('/register')
    .send({
      client_name: name,
      redirect_uris: [redirectUri],
      token_endpoint_auth_method: 'none',
    });
  const verifier = crypto.randomBytes(32).toString('base64url');
  const authorization = await request(app)
    .get('/authorize')
    .query({
      client_id: client.body.client_id,
      redirect_uri: redirectUri,
      response_type: 'code',
      code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      resource: RESOURCE,
      ...(scope && { scope }),
    });
  const requestId = new URL(authorization.headers.location).searchParams.get('request');

  if (!requestId) {
    throw new Error(authorization.headers.location);
  }

  const approval = await asUser(world.id).post(`/api/mcp/oauth/requests/${requestId}/approve`, {
    workspaceId: world.workspaceId,
    includeFiles: false,
    ...choice,
  });
  const token = await request(app)
    .post('/token')
    .type('form')
    .send({
      grant_type: 'authorization_code',
      client_id: client.body.client_id,
      code: new URL(approval.body.data.redirectUrl).searchParams.get('code'),
      code_verifier: verifier,
      redirect_uri: redirectUri,
      resource: RESOURCE,
    });

  return { token: token.body.access_token as string, scope: token.body.scope as string };
};

const connectionsOf = async (world: World) =>
  (await asUser(world.id).get('/api/mcp/connections')).body.data as {
    id: string;
    access: { categories: boolean };
    mayNeedReconnect: boolean;
  }[];

const setSwitch = (world: World, id: string, isAllowed: unknown) =>
  asUser(world.id).put(`/api/mcp/connections/${id}/category-editing`, { isAllowed });

const auditTypes = async (world: World) =>
  (await McpAuditEvent.find({ userId: world.id }).sort({ createdAt: 1 }).lean()).map(
    ({ type }) => type
  );

const listTools = async (token: string) => {
  const res = await request(app)
    .post('/mcp')
    .set('Accept', 'application/json, text/event-stream')
    .set('Authorization', bearer(token))
    .send({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} });
  const line = res.text.split('\n').find(text => text.startsWith('data:'));

  return JSON.parse(line ? line.slice('data:'.length) : res.text).result.tools as {
    name: string;
    annotations: Record<string, boolean>;
  }[];
};

describe('the approval screen', () => {
  it.each([
    ['nothing was chosen', {}, false],
    ['the box was left empty', { allowCategoryEditing: false }, false],
    ['the box was checked', { allowCategoryEditing: true }, true],
  ])('gives editing only when %s', async (_what, choice, canEdit) => {
    const world = await createWorld();
    const target = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense',
      'Dates'
    );
    const { token, scope } = await connect(world, { choice });
    const id = await seedExpense(world);

    expect(scope.split(' ').includes(MCP_CONFIG.categoriesScope)).toBe(canEdit);
    expect((await connectionsOf(world))[0].access.categories).toBe(canEdit);
    expect(!(await preview(token, [{ transactionId: id, category: target }])).isError).toBe(
      canEdit
    );
    expect((await auditTypes(world)).includes('MCP_EDITING_ALLOWED')).toBe(canEdit);
  });

  it('does not take editing from what the app asks for', async () => {
    const world = await createWorld();
    const attempt = connect(world, { scope: 'mcp:read mcp:categories' });
    const granted = await attempt.then(
      ({ scope }) => scope,
      () => ''
    );

    expect(granted).not.toContain(MCP_CONFIG.categoriesScope);
  });

  it('turns editing off on the connection the same app left behind, and only there', async () => {
    const world = await createWorld();
    const neighbour = await createWorld();
    const choice = { allowCategoryEditing: true };
    await connect(neighbour, { choice });
    await connect(world, { choice, name: 'ChatGPT', redirectUri: 'https://chatgpt.com/cb' });
    // Takes the name of another app, but answers elsewhere.
    await connect(world, { choice, redirectUri: 'https://other.example/cb' });
    await connect(world, { choice });
    await connect(world);

    const editing = await McpConnection.find({
      userId: world.id,
      scopes: MCP_CONFIG.categoriesScope,
    })
      .sort({ createdAt: 1 })
      .lean();

    expect(editing.map(({ name }) => name)).toEqual(['ChatGPT', 'Claude']);
    expect(await connectionsOf(world)).toHaveLength(4);
    expect((await connectionsOf(neighbour))[0].access.categories).toBe(true);
    expect((await auditTypes(world)).filter(type => type === 'MCP_EDITING_STOPPED')).toHaveLength(
      1
    );
  });
});

describe('the switch in Settings', () => {
  it('counts from the next request, both ways, without connecting again', async () => {
    const world = await createWorld();
    const target = await createCategory(
      { userId: world.id, workspaceId: world.workspaceId },
      'Expense',
      'Dates'
    );
    const id = await seedExpense(world);
    const { token } = await connect(world);
    const [{ id: connectionId }] = await connectionsOf(world);

    const on = await setSwitch(world, connectionId, true);
    await previewAndSave(token, [{ transactionId: id, category: target }]);
    const off = await setSwitch(world, connectionId, false);
    const refused = await preview(token, [
      { transactionId: id, category: world.expenseCategoryId },
    ]);

    expect(on.body.data.access.categories).toBe(true);
    expect(off.body.data.access.categories).toBe(false);
    expect(refused.isError).toBe(true);
    expect(await categoryOf(id)).toBe(target);
    expect((await auditTypes(world)).filter(type => type !== 'MCP_TOKEN_USED')).toEqual([
      'MCP_CONNECTED',
      'MCP_EDITING_ALLOWED',
      'MCP_CATEGORIES_CHANGED',
      'MCP_EDITING_STOPPED',
    ]);
  });

  it('records a change once and takes only true or false', async () => {
    const world = await createWorld();
    const { connectionId } = await connectApp(world, { canEdit: false });

    await setSwitch(world, connectionId, true);
    await setSwitch(world, connectionId, true);

    expect((await auditTypes(world)).filter(type => type === 'MCP_EDITING_ALLOWED')).toHaveLength(
      1
    );
    expect((await setSwitch(world, connectionId, 'yes')).status).toBe(400);
    expect((await setSwitch(world, 'not-an-id', true)).status).toBe(400);
  });

  it('has no such switch for a personal token, and its form can not ask for one', async () => {
    const world = await createWorld();
    const token = await connectClaude(world.id, world.workspaceId, {
      includeFiles: false,
      allowCategoryEditing: true,
    } as { includeFiles: boolean });
    const [connection] = await connectionsOf(world);

    expect(connection.access.categories).toBe(false);
    expect((await setSwitch(world, connection.id, true)).status).toBe(400);
    expect((await listTools(token)).map(({ name }) => name)).toEqual(
      expect.not.arrayContaining(EDITING_TOOLS)
    );
  });

  it('says to connect again only for connections older than the feature', async () => {
    const world = await createWorld();
    const { connectionId } = await connectApp(world);
    const setAge = (createdAt: Date) =>
      McpConnection.collection.updateOne(
        { _id: new Types.ObjectId(connectionId) },
        { $set: { createdAt } }
      );

    await setAge(new Date(MCP_CONFIG.categoryToolsReleasedAt.getTime() - 1000));
    const [old] = await connectionsOf(world);
    await setAge(new Date(MCP_CONFIG.categoryToolsReleasedAt.getTime() + 1000));
    const [recent] = await connectionsOf(world);

    expect(old).toMatchObject({ id: connectionId, mayNeedReconnect: true });
    expect(recent.mayNeedReconnect).toBe(false);
  });
});

describe('what the app is told about the tools', () => {
  it('marks saving and undoing as edits and everything else as reading', async () => {
    const world = await createWorld();
    const { token } = await connectApp(world, { canEdit: false });
    const tools = await listTools(token);
    const edits = tools.filter(tool => !tool.annotations.readOnlyHint).map(({ name }) => name);

    expect(tools.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['listCategories', ...EDITING_TOOLS])
    );
    expect(edits).toEqual(['saveCategoryChanges', 'undoCategoryChanges']);
  });

  it('lists every category with its umbrella, also for a personal token', async () => {
    const world = await createWorld();
    const token = await connectClaude(world.id, world.workspaceId, { includeFiles: false });

    const { structuredContent } = await callTool(token, 'listCategories', {});

    expect(structuredContent.categories).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: world.expenseCategoryId, type: 'Expense' }),
        expect.objectContaining({ id: world.incomeCategoryId, type: 'Income' }),
      ])
    );
  });
});
