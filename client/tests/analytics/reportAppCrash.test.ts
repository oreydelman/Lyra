import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const signIn = (analyticsConsent: string) => {
  localStorage.setItem('token', 'token-1');
  localStorage.setItem('user', JSON.stringify({ _id: 'u1', analyticsConsent }));
};

const loadReporter = async () => {
  vi.resetModules();

  return (await import('@/utils/reportAppCrash')).reportAppCrash;
};

const crash = new TypeError('cannot read 4520 of dana@example.com in קניות');

describe('reporting a crash', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}')));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    window.history.pushState({}, '', '/transactions/64b7f0c2a1b2c3d4e5f60718');
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sends the page without ids and a cleaned description, once per page load', async () => {
    signIn('accepted');
    const reportAppCrash = await loadReporter();

    reportAppCrash(crash, { componentStack: '' });
    reportAppCrash(crash, { componentStack: '' });

    expect(fetch).toHaveBeenCalledTimes(1);
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string);
    expect(body).toEqual({ page: '/transactions/:id', description: 'TypeError: cannot read of in' });
  });

  it('keeps the console error', async () => {
    signIn('accepted');
    const reportAppCrash = await loadReporter();

    reportAppCrash(crash, { componentStack: '' });

    expect(console.error).toHaveBeenCalledWith('ErrorBoundary caught an error:', crash, { componentStack: '' });
  });

  it.each(['rejected', 'pending'])('sends nothing when tracking is %s', async consent => {
    signIn(consent);
    const reportAppCrash = await loadReporter();

    reportAppCrash(crash, { componentStack: '' });

    expect(fetch).not.toHaveBeenCalled();
  });

  it('sends nothing for someone who is not logged in', async () => {
    const reportAppCrash = await loadReporter();

    reportAppCrash(crash, { componentStack: '' });

    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not throw when sending fails', async () => {
    signIn('accepted');
    vi.mocked(fetch).mockRejectedValue(new Error('offline'));
    const reportAppCrash = await loadReporter();

    expect(() => reportAppCrash(crash, { componentStack: '' })).not.toThrow();
    await new Promise(resolve => setTimeout(resolve, 0));
  });
});
