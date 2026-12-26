import { readFileSync } from 'fs';
import path from 'path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../../../src/app';
import Transaction from '../../../src/models/Transaction';
import { bearer } from '../../helpers/tokens';
import { asUser } from '../helpers/api';
import {
  createPremiumWorld,
  createTransactionFor,
  jpegBytes,
  uploadAttachment,
} from '../helpers/attachments';
import { addMember, createUser, World } from '../helpers/factories';

const createToken = async (world: World, choice: { includeFiles?: boolean }) => {
  const created = await asUser(world.id).post('/api/mcp/connections/personal', {
    workspaceId: world.workspaceId,
    name: 'Test',
    ...choice,
  });

  expect(created.status).toBe(201);

  return created.body.data.token as string;
};

// The server may answer as an event stream, whose data line holds the same JSON.
const callTool = async (token: string, name: string, args: Record<string, unknown>) => {
  const res = await request(app)
    .post('/mcp')
    .set('Accept', 'application/json, text/event-stream')
    .set('Authorization', bearer(token))
    .send({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  const line = res.text.split('\n').find(text => text.startsWith('data:'));

  return JSON.parse(line ? line.slice('data:'.length) : res.text).result;
};

const seedFile = async (world: World) => {
  const transactionId = await createTransactionFor(world);
  await Transaction.updateOne({ _id: transactionId }, { note: 'dinner with friends' });
  const uploaded = await uploadAttachment(world.id, transactionId, jpegBytes(), {
    filename: 'receipt.jpg',
    contentType: 'image/jpeg',
  });

  return { transactionId, fileId: uploaded.body.data.fileId as string };
};

const NOVEMBER = { month: '2026-11' };

describe('what a connection may read', () => {
  it('opens a file found through search once files are allowed', async () => {
    const world = await createPremiumWorld();
    const { fileId } = await seedFile(world);
    const token = await createToken(world, { includeFiles: true });

    const found = await callTool(token, 'searchTransactions', { ...NOVEMBER, hasFiles: true });
    const [row] = found.structuredContent.transactions;
    const opened = await callTool(token, 'readFile', {
      transactionId: row.transactionId,
      fileId: row.files[0].fileId,
    });

    expect(row).toMatchObject({ comment: 'dinner with friends', files: [{ fileId }] });
    expect(opened.isError).toBeFalsy();
    expect(opened.content[1]).toEqual({
      type: 'image',
      mimeType: 'image/jpeg',
      data: jpegBytes().toString('base64'),
    });
  });

  it('reads the text of an attached PDF', async () => {
    const world = await createPremiumWorld();
    const transactionId = await createTransactionFor(world);
    const bill = readFileSync(path.join(__dirname, '../../attachments/files/bill.pdf'));
    const uploaded = await uploadAttachment(world.id, transactionId, bill);
    const token = await createToken(world, { includeFiles: true });

    const opened = await callTool(token, 'readFile', {
      transactionId,
      fileId: uploaded.body.data.fileId,
    });

    expect(opened.isError).toBeFalsy();
    expect(opened.content[1].text).toContain('חשבון חשמל');
  });

  it('refuses the same file when files were not allowed', async () => {
    const world = await createPremiumWorld();
    const file = await seedFile(world);
    const token = await createToken(world, { includeFiles: false });

    const found = await callTool(token, 'searchTransactions', NOVEMBER);
    const [row] = found.structuredContent.transactions;

    expect(row).toMatchObject({ comment: 'dinner with friends', fileCount: 1 });
    expect(row).not.toHaveProperty('files');
    expect((await callTool(token, 'readFile', file)).isError).toBe(true);
  });

  it('keeps a connection approved without the new choice exactly as it was', async () => {
    const world = await createPremiumWorld();
    const file = await seedFile(world);
    const token = await createToken(world, {});

    const found = await callTool(token, 'searchTransactions', NOVEMBER);
    const overview = await callTool(token, 'getOverview', NOVEMBER);

    expect(found.structuredContent.transactions[0]).not.toHaveProperty('comment');
    expect(found.structuredContent.transactions[0]).not.toHaveProperty('fileCount');
    expect(overview.structuredContent).not.toHaveProperty('members');
    expect((await callTool(token, 'readFile', file)).isError).toBe(true);
  });

  it('refuses a file of another household, also through an own transaction', async () => {
    const owner = await createPremiumWorld();
    const stranger = await createPremiumWorld();
    const file = await seedFile(owner);
    const ownTransactionId = await createTransactionFor(stranger);
    const token = await createToken(stranger, { includeFiles: true });

    const direct = await callTool(token, 'readFile', file);
    const slippedIn = await callTool(token, 'readFile', {
      transactionId: ownTransactionId,
      fileId: file.fileId,
    });

    expect(direct.isError).toBe(true);
    expect(slippedIn.isError).toBe(true);
  });

  it('names the household members without their email addresses', async () => {
    const world = await createPremiumWorld();
    const partner = await createUser();
    await addMember(world.workspaceId, partner.id, 'member');
    const token = await createToken(world, { includeFiles: false });

    const overview = await callTool(token, 'getOverview', NOVEMBER);

    expect(overview.structuredContent.members).toHaveLength(2);
    expect(JSON.stringify(overview)).not.toContain(partner.email);
  });
});
