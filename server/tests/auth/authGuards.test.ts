import { spawnSync } from 'child_process';
import path from 'path';
import { describe, expect, it } from 'vitest';

const serverRoot = path.resolve(__dirname, '../..');

// A separate process, because the guard runs when the module is first loaded.
const loadModule = (modulePath: string, env: Record<string, string>) =>
  spawnSync(
    process.execPath,
    ['-r', 'ts-node/register/transpile-only', '-e', `require('${modulePath}')`],
    { cwd: serverRoot, env: { ...process.env, ...env }, encoding: 'utf8', timeout: 60_000 }
  );

describe('test-only sign-in switches', () => {
  it('refuses to load in production when DEV_AUTH_BYPASS is on', () => {
    const result = loadModule('./src/routes/authRoutes', {
      NODE_ENV: 'production',
      DEV_AUTH_BYPASS: 'true',
    });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      'DEV_AUTH_BYPASS must not be enabled when NODE_ENV is production'
    );
  }, 60_000);

  it('loads in production when DEV_AUTH_BYPASS is off', () => {
    const result = loadModule('./src/routes/authRoutes', {
      NODE_ENV: 'production',
      DEV_AUTH_BYPASS: 'false',
    });

    expect(result.stderr).not.toContain('DEV_AUTH_BYPASS must not be enabled');
  }, 60_000);

  it('refuses to load in production when the fake Google switch is on', () => {
    const result = loadModule('./src/auth/googleVerifier', {
      NODE_ENV: 'production',
      E2E_FAKE_GOOGLE: 'true',
    });

    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(
      'E2E_FAKE_GOOGLE must not be enabled when NODE_ENV is production'
    );
  }, 60_000);

  it('loads in production with the fake Google switch off', () => {
    const result = loadModule('./src/auth/googleVerifier', {
      NODE_ENV: 'production',
      E2E_FAKE_GOOGLE: 'false',
    });

    expect(result.status).toBe(0);
  }, 60_000);
});
