import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { API_ROUTES } from '@/constants/Routes';
import { countYearWrapSignIn, usePublicWrapCounter } from '@/hooks/analytics/usePublicWrapCounter';
import { useYearWrapTracking } from '@/hooks/analytics/useYearWrapTracking';

const auth = vi.hoisted(() => ({ user: null as null | object }));
const post = vi.hoisted(() => vi.fn());

vi.mock('@/api/axios', () => ({ default: { post } }));
vi.mock('@/providers/AuthProvider', () => ({ useAuth: () => auth }));

const USER = { email: 'dana@example.com', analyticsConsent: 'pending' as const };

describe('yearly wrap tracking', () => {
  beforeEach(() => {
    auth.user = null;
    post.mockReset().mockResolvedValue({});
  });

  afterEach(() => vi.unstubAllGlobals());

  it('counts a guest on the public page, sending the step and nothing else', () => {
    renderHook(usePublicWrapCounter).result.current('wrap_opened');

    expect(post.mock.calls).toEqual([[API_ROUTES.PUBLIC_YEAR_WRAP_STEPS, { step: 'wrap_opened' }]]);
  });

  it.each(['rejected', 'pending'])('sends nothing for a user whose consent is %s', consent => {
    auth.user = { ...USER, analyticsConsent: consent };

    renderHook(usePublicWrapCounter).result.current('page_viewed_user');
    renderHook(useYearWrapTracking).result.current('opened', 'bell');

    expect(post).not.toHaveBeenCalled();
  });

  it('does not count the browser that prerenders the page', () => {
    vi.stubGlobal('navigator', { webdriver: true, userAgent: 'Chrome' });

    renderHook(usePublicWrapCounter).result.current('page_viewed_guest');

    expect(post).not.toHaveBeenCalled();
  });

  it.each([
    [true, 'signed_up'],
    [false, 'logged_in'],
  ])('when terms are asked for: %s, the sign-in counts as %s', (showTerms, step) => {
    countYearWrapSignIn({ user: USER, showTerms });

    expect(post).toHaveBeenCalledWith(API_ROUTES.PUBLIC_YEAR_WRAP_STEPS, { step });
  });

  it('does not count the login of a user who refused tracking', () => {
    countYearWrapSignIn({ user: { ...USER, analyticsConsent: 'rejected' }, showTerms: false });

    expect(post).not.toHaveBeenCalled();
  });
});
