import request from 'supertest';
import { describe, expect, it } from 'vitest';

import app from '../../src/app';

describe('public routes', () => {
  it('GET /health is 200', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
  });

  it('GET /api/shortcut/token is intentionally open (no auth middleware)', async () => {
    const res = await request(app)
      .get('/api/shortcut/token')
      .query({ code: '3f2c1d8e-6b1a-4c2e-9f3a-1b2c3d4e5f60' });

    expect(res.status).toBe(200);
  });

  it('GET /api/shortcut/token rejects a missing or malformed code with 400', async () => {
    const missing = await request(app).get('/api/shortcut/token');
    const malformed = await request(app).get('/api/shortcut/token').query({ code: 'nope' });

    expect(missing.status).toBe(400);
    expect(malformed.status).toBe(400);
  });
});
