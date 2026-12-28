import { InternalAxiosRequestConfig } from 'axios';
import { afterEach, describe, expect, it } from 'vitest';

import api from '@/api/axios';
import { requestPasswordReset } from '@/api/passwordAuth';

const originalAdapter = api.defaults.adapter;

const captureRequests = () => {
  const requests: InternalAxiosRequestConfig[] = [];

  api.defaults.adapter = async config => {
    requests.push(config);

    return {
      data: { success: true, data: {} },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  return requests;
};

describe('the language header', () => {
  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it('goes with email sign-in requests', async () => {
    const requests = captureRequests();

    await requestPasswordReset('a@b.co');

    expect(requests[0].headers.get('X-App-Locale')).toMatch(/^(he|en)$/);
  });

  it('stays off every other request, so an older server keeps answering them', async () => {
    const requests = captureRequests();

    await api.get('/api/accounts');

    expect(requests[0].headers.has('X-App-Locale')).toBe(false);
  });
});
