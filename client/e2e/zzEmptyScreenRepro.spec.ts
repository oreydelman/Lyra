/* Temporary: reproduces the empty screen on the built app, and is removed before this branch is merged. */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

import { chromium, type Page, test } from '@playwright/test';

import { closeDb, finishSetupViaApi, signUpViaApi, uniqueEmail } from './helpers/stack';
import { E2E_PORTS } from './stack/ports.mjs';

const PORT = 3177;
const BASE = `http://localhost:${PORT}`;
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'lyra-repro-'));
const v1 = path.join(work, 'v1');
const v2 = path.join(work, 'v2');

const state = { version: v1, delayScriptMs: 0, storeScript: true, log: [] as string[] };
let server: http.Server;
let session: { token: string; user: unknown };

const MIME: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.txt': 'text/plain',
};

const makeSecondVersion = () => {
  fs.cpSync(v1, v2, { recursive: true });
  const name = fs.readdirSync(path.join(v2, 'assets')).find(f => /^index-.*\.js$/.test(f) && fs.statSync(path.join(v2, 'assets', f)).size > 1_000_000)!;
  const next = 'index-NEWVERSN.js';
  fs.renameSync(path.join(v2, 'assets', name), path.join(v2, 'assets', next));
  const files = [path.join(v2, 'index.html'), ...fs.readdirSync(path.join(v2, 'assets')).filter(f => f.endsWith('.js')).map(f => path.join(v2, 'assets', f))];
  files.forEach(f => fs.writeFileSync(f, fs.readFileSync(f, 'utf-8').split(name).join(next)));
};

const proxyApi = (req: http.IncomingMessage, res: http.ServerResponse) => {
  const headers = { ...req.headers };
  delete headers.origin;
  const up = http.request({ host: '127.0.0.1', port: E2E_PORTS.api, path: req.url, method: req.method, headers }, r => {
    res.writeHead(r.statusCode ?? 500, r.headers);
    r.pipe(res);
  });
  up.on('error', () => res.destroy());
  req.pipe(up);
};

// Same answers as the live site gave on Dec 27: files, else the app page with 200, all max-age=0, must-revalidate.
const answer = async (req: http.IncomingMessage, res: http.ServerResponse) => {
  const pathname = new URL(req.url!, BASE).pathname;
  if (pathname.startsWith('/api/')) {
    proxyApi(req, res);
    return;
  }
  const direct = path.join(state.version, pathname);
  const found = pathname !== '/' && fs.existsSync(direct) && fs.statSync(direct).isFile();
  const file = found ? direct : path.join(state.version, 'index.html');
  const isAppScript = /\/assets\/index-.*\.js$/.test(pathname);
  const etag = `"${path.basename(state.version)}-${fs.statSync(file).size}-${path.basename(file)}"`;
  const same = req.headers['if-none-match'] === etag;
  if (isAppScript || !path.extname(pathname)) {
    state.log.push(`${pathname} -> ${same ? 304 : 200} ${found ? 'file' : 'app page'}`);
  }
  if (isAppScript && state.delayScriptMs) {
    await new Promise(r => setTimeout(r, state.delayScriptMs));
  }
  res.writeHead(same ? 304 : 200, {
    'Content-Type': MIME[path.extname(file)] ?? 'application/octet-stream',
    'Cache-Control': isAppScript && found && !state.storeScript ? 'no-store' : 'public, max-age=0, must-revalidate',
    ETag: etag,
  });
  res.end(same ? undefined : fs.readFileSync(file));
};

const look = async (page: Page, label: string) => {
  const seen = await Promise.race([
    page.evaluate(() => {
      const root = document.getElementById('root');
      const isHidden = !root || getComputedStyle(root).visibility === 'hidden';
      return {
        path: location.pathname,
        hideClass: document.documentElement.classList.contains('lyra-hide-prerender'),
        elementsInRoot: root?.querySelectorAll('*').length ?? -1,
        visibleText: isHidden ? '' : (root?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 80),
        painted: performance.getEntriesByType('paint').map(p => p.name).join(','),
        background: getComputedStyle(document.body).backgroundColor,
      };
    }),
    new Promise(r => setTimeout(() => r('page did not answer'), 4000)),
  ]).catch(e => String(e));
  console.log(`REPRO ${label} ${JSON.stringify(seen)} REQUESTS ${JSON.stringify(state.log)}`);
  await page.screenshot({ path: test.info().outputPath(`${label}.png`), timeout: 5000 }).then(
    () => test.info().attach(label, { path: test.info().outputPath(`${label}.png`), contentType: 'image/png' }),
    e => console.log(`REPRO ${label} no screenshot: ${String(e).slice(0, 80)}`)
  );
  state.log = [];
};

const signIn = async (page: Page) => {
  await page.goto(`${BASE}/robots.txt`);
  await page.evaluate(([t, u]) => {
    localStorage.setItem('token', t);
    localStorage.setItem('user', u);
  }, [session.token, JSON.stringify(session.user)] as const);
};

test.describe('empty screen, on the built app', () => {
  test.beforeAll(async () => {
    test.setTimeout(240_000);
    execSync(`npx vite build --outDir ${v1} --emptyOutDir`, {
      stdio: 'ignore',
      env: { ...process.env, VITE_API_URL: '', VITE_GOOGLE_CLIENT_ID: 'e2e-google-client', VITE_DEV_AUTH_BYPASS: 'false' },
    });
    makeSecondVersion();
    session = await signUpViaApi(uniqueEmail('repro'), 'Correct-Horse-42');
    await finishSetupViaApi(session.token);
    server = http.createServer((q, s) => void answer(q, s)).listen(PORT);
  });
  test.beforeEach(() => {
    Object.assign(state, { version: v1, delayScriptMs: 0, storeScript: true, log: [] });
  });
  test.afterAll(async () => {
    server?.closeAllConnections();
    server?.close();
    await closeDb();
  });

  test('A normal open', async ({ page }) => {
    await signIn(page);
    state.log = [];
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(600);
    await look(page, 'A1-after-0.6s');
    await page.waitForTimeout(5000);
    await look(page, 'A2-after-5.6s');
  });

  test('B page restored after an update, old script no longer kept on the phone', async ({ page }) => {
    await signIn(page);
    state.storeScript = false;
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(4000);
    await look(page, 'B1-before-update');
    await page.goto('about:blank');
    state.version = v2;
    await page.goBack({ waitUntil: 'commit' });
    await page.waitForTimeout(8000);
    await look(page, 'B2-restored-after-update');
    await page.reload();
    await page.waitForTimeout(5000);
    await look(page, 'B3-after-refresh');
  });

  test('C page restored after an update, old script still kept on the phone', async ({ page }) => {
    await signIn(page);
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(4000);
    state.log = [];
    await page.goto('about:blank');
    state.version = v2;
    await page.goBack({ waitUntil: 'commit' });
    await page.waitForTimeout(6000);
    await look(page, 'C-restored-after-update');
  });

  test('D fresh open after an update', async ({ page }) => {
    await signIn(page);
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(4000);
    state.log = [];
    state.version = v2;
    await page.goto('about:blank');
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(5000);
    await look(page, 'D-fresh-open-after-update');
  });

  test('E slow script', async ({ page }) => {
    await signIn(page);
    state.delayScriptMs = 12_000;
    await page.goto(`${BASE}/`, { waitUntil: 'commit' });
    await page.waitForTimeout(3000);
    await look(page, 'E1-slow-after-3s');
    await page.waitForTimeout(8000);
    await look(page, 'E2-slow-after-11s');
    await page.waitForTimeout(8000);
    await look(page, 'E3-slow-script-arrived');
  });

  test('F fonts hang', async ({ page }) => {
    await signIn(page);
    await page.route('https://fonts.googleapis.com/**', () => {});
    await page.goto(`${BASE}/`, { waitUntil: 'commit' });
    await page.waitForTimeout(8000);
    await look(page, 'F-fonts-hang-8s');
  });

  test('G server does not answer', async ({ page }) => {
    await signIn(page);
    await page.route('**/api/**', () => {});
    await page.goto(`${BASE}/`, { waitUntil: 'commit' });
    await page.waitForTimeout(8000);
    await look(page, 'G-api-hangs-8s');
  });

  test('H browser killed and restored after an update', async () => {
    const profile = path.join(work, 'profile');
    const launch = (args: string[]) =>
      chromium.launchPersistentContext(profile, { channel: 'chromium', args, viewport: { width: 360, height: 640 } });
    state.storeScript = false;
    const first = await launch([]);
    const page = first.pages()[0] ?? (await first.newPage());
    await signIn(page);
    await page.goto(`${BASE}/`);
    await page.waitForTimeout(5000);
    await look(page, 'H1-before');
    await first.close();
    state.version = v2;
    state.log = [];
    const second = await launch(['--restore-last-session']);
    await new Promise(r => setTimeout(r, 9000));
    console.log(`REPRO H pages ${JSON.stringify(second.pages().map(p => p.url()))}`);
    const restored = second.pages().find(p => p.url().startsWith(BASE));
    if (restored) {
      await look(restored, 'H2-restored');
    }
    await second.close();
  });
});
