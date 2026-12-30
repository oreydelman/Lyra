import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

/**
 * Authentication rate limiter
 * Strict limit to prevent brute force attacks on login
 * 50 requests per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts, please try again later.',
});

/**
 * General API rate limiter
 * Baseline limit for all authenticated routes
 * 300 requests per 15 minutes per IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests to the API, please wait before making new requests.',
});

/**
 * Chat/AI service rate limiter
 * Strict limit to protect Gemini API quota and prevent abuse
 * 20 requests per minute per IP
 */
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests to AI service, please wait before asking again.',
});

/**
 * Data export rate limiter
 * Export is read-heavy (7 collection scans) and the response can be megabytes;
 * cap per authenticated user to prevent abuse / DB hammering
 * 5 requests per hour per user
 */
export const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.userId ?? ipKeyGenerator(req.ip ?? '') ?? 'anonymous',
  message: 'Too many export requests, please try again in an hour.',
});

/**
 * Apple Pay Shortcut token-poll rate limiter
 * The shortcut polls GET /api/shortcut/token unauthenticated while waiting for approval
 * 20 requests per minute per IP
 */
export const shortcutPollLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many shortcut poll requests, please slow down.',
});

/**
 * Full DB backup rate limiter
 * Scans every collection unscoped; admin-only but still capped tightly per user
 * 3 requests per hour per admin
 */
export const backupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.userId ?? ipKeyGenerator(req.ip ?? '') ?? 'anonymous',
  message: 'Too many backup requests, please try again in an hour.',
});

/**
 * Workspace invitation rate limiter
 * Each invitation sends an email to an arbitrary address; revoke + re-invite must not become a spam loop
 * 10 requests per hour per user
 */
export const invitationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.userId ?? ipKeyGenerator(req.ip ?? '') ?? 'anonymous',
  message: 'Too many invitations, please try again in an hour.',
});

/**
 * Feedback rate limiter
 * Each submission emails the team; caps abuse of the outbound email quota
 * 10 requests per hour per user
 */
export const feedbackLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: req => req.userId ?? ipKeyGenerator(req.ip ?? '') ?? 'anonymous',
  message: 'Too much feedback submitted, please try again in an hour.',
});

/**
 * Attachment upload rate limiter
 * Files are up to 10MB each, so uploads are limited tighter than the general API.
 * 30 uploads per 15 minutes per IP
 */
export const attachmentUploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many file uploads, please wait before uploading again.',
});

/**
 * Public yearly wrap step rate limiter
 * The page has no sign-in, so this is what keeps one visitor from inflating the counts
 * 60 requests per 15 minutes per IP
 */
export const publicWrapStepLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests, please slow down.',
});

/**
 * Rate limiter for the anonymous counts of the sign-up pages
 * Same reason and limit as the wrap page, counted apart so one page never uses up the other's
 * 60 requests per 15 minutes per IP
 */
export const publicSignupStepLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests, please slow down.',
});
