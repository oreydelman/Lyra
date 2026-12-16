import { EventEmitter } from 'events';
import express from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestIdMiddleware } from '../../src/middlewares/requestIdMiddleware';
import { requestLoggerMiddleware } from '../../src/middlewares/requestLoggerMiddleware';

const INSTAGRAM_UA =
  'Mozilla/5.0 (Linux; Android 13; wv) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 Instagram 310.0.0.37.109 Android';

const buildApp = () => {
  const app = express();
  app.use(requestIdMiddleware);
  app.use(requestLoggerMiddleware);
  app.get('/health', (_req, res) => res.json({ ok: true }));
  app.get('/ok', (_req, res) => res.json({ ok: true }));
  app.get('/missing', (_req, res) => res.status(404).json({}));
  app.get('/boom', (_req, res) => res.status(500).json({}));
  app.post('/api/auth/google-login', (_req, res) => res.status(401).json({}));

  return app;
};

const loggedLines = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.map(([line]) => JSON.parse(String(line)));

describe('requestLoggerMiddleware', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logs one structured line per finished request', async () => {
    await request(buildApp()).get('/ok').set('Origin', 'https://app.example').set('User-Agent', INSTAGRAM_UA);

    const [entry, ...rest] = loggedLines(logSpy);

    expect(rest).toHaveLength(0);
    expect(entry).toMatchObject({
      level: 'info',
      event: 'http_request',
      method: 'GET',
      path: '/ok',
      statusCode: 200,
      origin: 'https://app.example',
      browser: 'Chrome',
      os: 'Android',
      inAppBrowser: true,
      inAppApp: 'instagram',
    });
    expect(entry.requestId).toEqual(expect.any(String));
    expect(entry.durationMs).toEqual(expect.any(Number));
    expect(JSON.stringify(entry)).not.toContain('Mozilla');
  });

  it('maps status codes to levels', async () => {
    const app = buildApp();
    await request(app).get('/missing');
    await request(app).get('/boom');

    expect(loggedLines(logSpy).map(entry => entry.level)).toEqual(['warn', 'error']);
  });

  it('names the Google login event and strips the query string', async () => {
    await request(buildApp()).post('/api/auth/google-login?code=secret-code&state=secret-state');

    const [entry] = loggedLines(logSpy);

    expect(entry).toMatchObject({ event: 'google_auth_login', path: '/api/auth/google-login', statusCode: 401 });
    expect(JSON.stringify(entry)).not.toContain('secret');
  });

  it('skips health checks, favicon, static assets and preflights', async () => {
    const app = buildApp();
    await request(app).get('/health');
    await request(app).get('/favicon.ico');
    await request(app).get('/assets/index-abc123.js');
    await request(app).options('/ok');

    expect(logSpy).not.toHaveBeenCalled();
  });

  it('logs an aborted request once, with no status code', () => {
    const req = { method: 'GET', originalUrl: '/slow', headers: {}, id: 'req-1' };
    const res = Object.assign(new EventEmitter(), { headersSent: false, writableFinished: false, statusCode: 200 });
    const next = vi.fn();

    requestLoggerMiddleware(req as never, res as never, next);
    res.emit('close');
    res.emit('finish');

    const entries = loggedLines(logSpy);

    expect(next).toHaveBeenCalledOnce();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ requestId: 'req-1', level: 'warn', statusCode: null, aborted: true });
  });

  it('swallows internal failures and still continues the request', () => {
    const req = { method: 'GET', headers: {} };
    const next = vi.fn();

    expect(() => requestLoggerMiddleware(req as never, new EventEmitter() as never, next)).not.toThrow();
    expect(next).toHaveBeenCalledOnce();
  });
});
