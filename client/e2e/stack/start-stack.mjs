import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { startFakeResend } from './fakeResend.mjs';
import { E2E_JWT_SECRET, E2E_MONGO_URI, E2E_PORTS } from './ports.mjs';

// The whole app for end-to-end tests: in-memory MongoDB, a fake Resend, the real API, the real UI.
const here = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(here, '../..');
const serverRoot = path.resolve(clientRoot, '../server');
const requireFromServer = createRequire(path.join(serverRoot, 'package.json'));
const { MongoMemoryReplSet } = requireFromServer('mongodb-memory-server');

const children = [];

const run = (command, args, options) => {
  const child = spawn(command, args, { stdio: 'inherit', ...options });
  children.push(child);
  child.on('exit', code => {
    if (code && code !== 0) {
      console.error(`${command} exited with ${code}`);
      shutdown(1);
    }
  });

  return child;
};

let replSet;

const shutdown = async (code = 0) => {
  children.forEach(child => child.kill('SIGTERM'));
  await replSet?.stop();
  process.exit(code);
};

process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());

replSet = await MongoMemoryReplSet.create({
  replSet: { name: 'e2e', count: 1 },
  instanceOpts: [{ port: E2E_PORTS.mongo }],
});
await startFakeResend(E2E_PORTS.mail);

run(process.execPath, ['-r', 'ts-node/register/transpile-only', 'src/server.ts'], {
  cwd: serverRoot,
  env: {
    ...process.env,
    NODE_ENV: 'test',
    PORT: String(E2E_PORTS.api),
    MONGO_URI: E2E_MONGO_URI,
    JWT_SECRET: E2E_JWT_SECRET,
    JWT_ISSUER: 'lyra-e2e',
    JWT_AUDIENCE: 'lyra-e2e',
    CORS_ORIGINS: `http://localhost:${E2E_PORTS.app}`,
    RESEND_API_KEY: 're_e2e_fake',
    RESEND_BASE_URL: `http://127.0.0.1:${E2E_PORTS.mail}`,
    FEEDBACK_RECIPIENT_EMAIL: 'team@e2e.invalid',
    GOOGLE_CLIENT_ID: 'e2e-google-client',
    E2E_FAKE_GOOGLE: 'true',
    DEV_AUTH_BYPASS: 'false',
    APP_URL: `http://localhost:${E2E_PORTS.app}`,
    GEMINI_API_KEY: 'e2e-not-used',
    CRON_SECRET: 'e2e-cron',
    ENABLE_DB_BACKUP: 'false',
  },
});

// Start the UI only once the API answers, so Playwright never sees a half-started stack.
const waitForApi = async () => {
  for (let attempt = 0; attempt < 240; attempt += 1) {
    try {
      await fetch(`http://127.0.0.1:${E2E_PORTS.api}/api/health`);

      return;
    } catch {
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  throw new Error('The API did not start within 60 seconds');
};
await waitForApi();

run(
  process.execPath,
  [
    path.resolve(clientRoot, '../node_modules/vite/bin/vite.js'),
    '--port',
    String(E2E_PORTS.app),
    '--strictPort',
  ],
  {
    cwd: clientRoot,
    env: {
      ...process.env,
      BROWSER: 'none',
      VITE_API_URL: `http://localhost:${E2E_PORTS.api}`,
      VITE_GOOGLE_CLIENT_ID: 'e2e-google-client',
      VITE_DEV_AUTH_BYPASS: 'false',
    },
  }
);
