import { Types } from 'mongoose';
import { describe, expect, it, vi } from 'vitest';

const auditRepo = vi.hoisted(() => ({ insertAuthAuditEvent: vi.fn() }));
const codeRepo = vi.hoisted(() => ({
  findCode: vi.fn(),
  upsertCode: vi.fn(),
  deleteCodeById: vi.fn(),
  consumeCode: vi.fn(),
  incrementAttemptsBelow: vi.fn(),
  markVerifiedOnce: vi.fn(),
}));

vi.mock('../../src/repositories/authAuditEventRepository', () => auditRepo);
vi.mock('../../src/repositories/authCodeRepository', () => codeRepo);
vi.mock('../../src/services/authEmailService', () => ({
  sendAuthCodeEmail: vi.fn(async () => ({ delivered: true })),
}));

import { recordAuthEvent } from '../../src/services/authAuditService';
import { issueCode } from '../../src/services/authCodeService';

describe('audit writes', () => {
  it('never throws and never logs the email when the audit write fails', async () => {
    auditRepo.insertAuthAuditEvent.mockRejectedValue(new Error('db down'));
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(
      recordAuthEvent({ type: 'password_login_failed', email: 'a@b.co', ip: '1.2.3.4' })
    ).resolves.toBeUndefined();
    expect(error.mock.calls.join(' ')).not.toMatch(/a@b\.co|1\.2\.3\.4/);
    error.mockRestore();
  });
});

describe('code storage races', () => {
  it('retries once when two requests create the same code document at once', async () => {
    codeRepo.findCode.mockResolvedValue(null);
    codeRepo.upsertCode
      .mockRejectedValueOnce(Object.assign(new Error('dup'), { code: 11000 }))
      .mockResolvedValueOnce({ _id: new Types.ObjectId() });

    await expect(
      issueCode({ purpose: 'signup', email: 'a@b.co', locale: 'he' })
    ).resolves.toMatchObject({
      expiresInSeconds: 600,
    });
    expect(codeRepo.upsertCode).toHaveBeenCalledTimes(2);
  });

  it('passes on any other storage failure', async () => {
    codeRepo.findCode.mockResolvedValue(null);
    codeRepo.upsertCode.mockRejectedValueOnce(new Error('db down'));

    await expect(issueCode({ purpose: 'signup', email: 'a@b.co', locale: 'he' })).rejects.toThrow(
      'db down'
    );
  });
});

describe('fake Google verifier for end-to-end tests', () => {
  it('reads only tokens with its own prefix', async () => {
    vi.resetModules();
    process.env.E2E_FAKE_GOOGLE = 'true';
    const { verifyGoogleIdToken } = await import('../../src/auth/googleVerifier');
    delete process.env.E2E_FAKE_GOOGLE;

    const payload = { sub: 'g-1', email: 'a@b.co', email_verified: true };
    const token = `e2e-fake-google:${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;

    expect(await verifyGoogleIdToken(token)).toEqual(payload);
    expect(await verifyGoogleIdToken('a-real-looking-token')).toBeUndefined();
  });
});
