import { NextFunction, Request, Response } from 'express';

import { SLOW_REQUEST_THRESHOLD_MS } from '../config/requestLogging';
import { summarizeClient } from '../utils/clientSummary';

// Analytics, not audit: these lines describe product traffic for debugging, not security-relevant
// "who did what" records, so Render's log retention applies and no Mongo TTL is involved.

const DEFAULT_EVENT = 'http_request';
const ROUTE_EVENTS: Readonly<Record<string, string>> = {
  'POST /api/auth/google-login': 'google_auth_login',
  'POST /api/auth/login': 'password_auth_login',
  'POST /api/auth/signup': 'password_auth_signup',
  'POST /api/auth/signup/verify': 'password_auth_signup_verify',
  'POST /api/auth/signup/link': 'password_auth_signup_link',
  'POST /api/auth/password/forgot': 'password_auth_forgot',
  'POST /api/auth/password/reset': 'password_auth_reset',
  'POST /api/auth/password/set': 'password_auth_set',
  'POST /api/auth/password/set/code': 'password_auth_set_code',
};

const SKIPPED_PATHS = new Set(['/', '/health', '/favicon.ico']);
const STATIC_ASSET_PATTERN = /\.(js|css|map|png|jpe?g|gif|svg|ico|webp|woff2?|ttf)$/i;
const MAX_ORIGIN_LENGTH = 100;
const NANOSECONDS_PER_MILLISECOND = 1_000_000;

type LogLevel = 'info' | 'warn' | 'error';

const stripQuery = (url: string) => url.split('?')[0];

const normalizePath = (url: string) => stripQuery(url).replace(/\/+$/, '') || '/';

const isNoise = (req: Request, path: string) =>
  req.method === 'OPTIONS' || SKIPPED_PATHS.has(path) || STATIC_ASSET_PATTERN.test(path);

const resolveStatusCode = (res: Response, aborted: boolean) =>
  aborted && !res.headersSent ? null : res.statusCode;

const levelForStatus = (statusCode: number | null): LogLevel => {
  if (statusCode === null) {
    return 'warn';
  }

  if (statusCode >= 500) {
    return 'error';
  }

  return statusCode >= 400 ? 'warn' : 'info';
};

const raiseForSlowness = (level: LogLevel, slow: boolean): LogLevel =>
  slow && level === 'info' ? 'warn' : level;

const readOrigin = (req: Request) => {
  const origin = req.headers.origin;

  return typeof origin === 'string' ? origin.slice(0, MAX_ORIGIN_LENGTH) : undefined;
};

const buildLogEntry = (req: Request, res: Response, durationMs: number, aborted: boolean) => {
  const path = normalizePath(req.originalUrl);
  const statusCode = resolveStatusCode(res, aborted);
  const slow = durationMs > SLOW_REQUEST_THRESHOLD_MS;
  const level = raiseForSlowness(levelForStatus(statusCode), slow);

  return {
    timestamp: new Date().toISOString(),
    level,
    requestId: req.id ?? 'unknown',
    userId: req.userId,
    event: ROUTE_EVENTS[`${req.method} ${path}`] ?? DEFAULT_EVENT,
    method: req.method,
    path,
    statusCode,
    durationMs,
    origin: readOrigin(req),
    ...summarizeClient(req.headers['user-agent']),
    slow: slow || undefined,
    aborted: aborted || undefined,
  };
};

const writeLogLine = (req: Request, res: Response, startedAt: bigint, aborted: boolean) => {
  const durationMs = Math.round(Number(process.hrtime.bigint() - startedAt) / NANOSECONDS_PER_MILLISECOND);

  console.log(JSON.stringify(buildLogEntry(req, res, durationMs, aborted)));
};

const logOnceWhenDone = (req: Request, res: Response) => {
  const startedAt = process.hrtime.bigint();
  let hasLogged = false;

  const logOnce = (aborted: boolean) => {
    if (hasLogged) {
      return;
    }

    hasLogged = true;

    try {
      writeLogLine(req, res, startedAt, aborted);
    } catch {
      // Logging must never affect the request it describes.
    }
  };

  res.once('finish', () => logOnce(false));
  res.once('close', () => logOnce(!res.writableFinished));
};

export const requestLoggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isNoise(req, normalizePath(req.originalUrl))) {
      logOnceWhenDone(req, res);
    }
  } catch {
    // Logging must never affect the request it describes.
  }

  return next();
};
