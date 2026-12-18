import { NextFunction, Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';

const MONGO_DUPLICATE_KEY_CODE = 11000;

const isDuplicateKeyError = (err: unknown) =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === MONGO_DUPLICATE_KEY_CODE;

// body-parser errors carry a `type`; their messages can quote the raw body, so they are never logged.
const BODY_PARSER_ERRORS: Readonly<Record<string, { statusCode: number; message: string }>> = {
  'entity.parse.failed': { statusCode: 400, message: 'Malformed JSON' },
  'entity.too.large': { statusCode: 413, message: 'Payload too large' },
};

const readBodyParserError = (err: unknown) => {
  const type = typeof err === 'object' && err !== null ? (err as { type?: unknown }).type : undefined;

  return typeof type === 'string' ? BODY_PARSER_ERRORS[type] : undefined;
};

const toHttpError = (err: unknown) => {
  if (err instanceof ApiError) {
    return { statusCode: err.statusCode, message: err.message, details: err.details };
  }

  const bodyParserError = readBodyParserError(err);

  if (bodyParserError) {
    return bodyParserError;
  }

  if (isDuplicateKeyError(err)) {
    return { statusCode: 409, message: 'Already exists' };
  }

  return { statusCode: 500, message: 'Internal server error' };
};

export const errorHandlerMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const isApiError = err instanceof ApiError;
  const bodyParserError = readBodyParserError(err);
  const { statusCode, message: responseMessage, details } = toHttpError(err) as {
    statusCode: number;
    message: string;
    details?: Record<string, unknown>;
  };
  const requestId = req.id ?? 'unknown';

  const logEntry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level: 'error',
    requestId,
    userId: req.userId,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: bodyParserError ? responseMessage : err instanceof Error ? err.message : String(err),
    isOperational: isApiError || !!bodyParserError,
  };

  if (!bodyParserError && (!isApiError || statusCode >= 500)) {
    logEntry.stack = err instanceof Error ? err.stack : undefined;
  }

  console.error(JSON.stringify(logEntry));

  const retryAfterSeconds = details?.retryAfterSeconds;

  if (typeof retryAfterSeconds === 'number') {
    res.setHeader('Retry-After', String(retryAfterSeconds));
  }

  return res
    .status(statusCode)
    .json({ success: false, error: responseMessage, ...(details ? { details } : {}), requestId });
};
