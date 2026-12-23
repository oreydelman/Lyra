import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const post = vi.fn();
let user: { _id: string; analyticsConsent: string } | null = null;

vi.mock('@/api/axios', () => ({ default: { post: (...args: unknown[]) => post(...args) } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => ({ user }) }));

const loadHooks = async () => {
  vi.resetModules();

  return {
    ...(await import('@/hooks/analytics/useFirstTransactionStartedTracking')),
    ...(await import('@/hooks/analytics/useImportFailureTracking')),
  };
};

describe('first transaction started', () => {
  beforeEach(() => {
    post.mockReset().mockResolvedValue({});
    user = { _id: 'u1', analyticsConsent: 'accepted' };
  });

  it('sends one request per page load however often the form opens', async () => {
    const { useFirstTransactionStartedTracking } = await loadHooks();
    const { rerender } = renderHook(({ open }) => useFirstTransactionStartedTracking('transaction_form', open), {
      initialProps: { open: false },
    });

    expect(post).not.toHaveBeenCalled();
    rerender({ open: true });
    rerender({ open: false });
    rerender({ open: true });
    renderHook(() => useFirstTransactionStartedTracking('import_page', true));

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith('/api/analytics/first-transaction-started', { entry: 'transaction_form' });
  });

  it('sends nothing for someone who declined tracking', async () => {
    user = { _id: 'u2', analyticsConsent: 'rejected' };
    const { useFirstTransactionStartedTracking } = await loadHooks();

    renderHook(() => useFirstTransactionStartedTracking('import_page', true));

    expect(post).not.toHaveBeenCalled();
  });

  it('keeps the form working when sending fails', async () => {
    post.mockRejectedValue(new Error('offline'));
    const { useFirstTransactionStartedTracking } = await loadHooks();

    expect(() => renderHook(() => useFirstTransactionStartedTracking('transaction_form', true))).not.toThrow();
    await new Promise(resolve => setTimeout(resolve, 0));
  });
});

describe('import failed', () => {
  afterEach(() => {
    post.mockReset();
  });

  it('sends only the reason, and nothing when tracking was declined', async () => {
    post.mockResolvedValue({});
    user = { _id: 'u1', analyticsConsent: 'accepted' };
    const { useImportFailureTracking } = await loadHooks();
    const { result } = renderHook(() => useImportFailureTracking());

    result.current('too_big');

    expect(post).toHaveBeenCalledWith('/api/analytics/import-failed', { reason: 'too_big' });

    user = { _id: 'u1', analyticsConsent: 'rejected' };
    post.mockClear();
    const { result: declined } = renderHook(() => useImportFailureTracking());
    declined.current('too_big');

    expect(post).not.toHaveBeenCalled();
  });

  it('does not throw when sending fails', async () => {
    post.mockRejectedValue(new Error('offline'));
    user = { _id: 'u1', analyticsConsent: 'accepted' };
    const { useImportFailureTracking } = await loadHooks();
    const { result } = renderHook(() => useImportFailureTracking());

    expect(() => result.current('save_failed')).not.toThrow();
    await new Promise(resolve => setTimeout(resolve, 0));
  });
});
