/* Temporary: times the opening on the built app, main against this branch. Removed before merging. */
import { type ChildProcess, execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { brotliCompressSync } from 'node:zlib';

import { type Page, test } from '@playwright/test';

import { closeDb, db, finishSetupViaApi, objectId, signUpViaApi, uniqueEmail } from './helpers/stack';
import { E2E_JWT_SECRET, E2E_MONGO_URI } from './stack/ports.mjs';

const API = 'http://localhost:5199';
const client = process.cwd();
const repo = path.resolve(client, '..');
const old = path.join(repo, 'client-before');
const VARIANTS = {
  before: { port: 3181, dist: '/tmp/opening/before' },
  after: { port: 3182, dist: '/tmp/opening/after' },
  split: { port: 3183, dist: '/tmp/opening/split' },
};
type Variant = keyof typeof VARIANTS;

const sh = (command: string, cwd = repo) => execSync(command, { cwd, stdio: 'pipe', env: process.env }).toString();
const log = (...parts: unknown[]) => console.log('OPENING', ...parts);

let api: ChildProcess;
const servers: http.Server[] = [];
let session: { token: string; user: unknown };

const build = (cwd: string, out: string) =>
  execSync(`npx vite build --outDir ${out} --emptyOutDir`, {
    cwd,
    stdio: 'pipe',
    env: { ...process.env, VITE_API_URL: API, VITE_GOOGLE_CLIENT_ID: 'x', VITE_DEV_AUTH_BYPASS: 'false' },
  });

const serve = ({ port, dist }: { port: number; dist: string }) => {
  const types: Record<string, string> = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json' };
  servers.push(
    http
      .createServer((req, res) => {
        const wanted = path.join(dist, new URL(req.url!, 'http://x').pathname);
        const file = fs.existsSync(wanted) && fs.statSync(wanted).isFile() ? wanted : path.join(dist, 'index.html');
        const etag = `"${path.basename(file)}-${fs.statSync(file).size}"`;
        const same = req.headers['if-none-match'] === etag;
        res.writeHead(same ? 304 : 200, { ETag: etag, 'Cache-Control': 'public, max-age=0, must-revalidate', 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
        res.end(same ? undefined : fs.readFileSync(file));
      })
      .listen(port)
  );
};

// The same branch with every page but the overview in its own file, only to see what that would save.
const split = path.join(repo, 'client-split');
const makeSplitCopy = () => {
  fs.rmSync(split, { recursive: true, force: true });
  fs.mkdirSync(split);
  sh('git archive HEAD client | tar -x --strip-components=1 -C client-split');
  if (fs.existsSync(path.join(client, 'node_modules'))) {
    fs.symlinkSync(path.join(client, 'node_modules'), path.join(split, 'node_modules'));
  }
  const file = path.join(split, 'src/routes/AppRoutes.tsx');
  const source = fs.readFileSync(file, 'utf-8');
  const pages: string[] = [];
  const rest = source
    .replace(/^import (\w+) from '(@\/pages\/(?!Overview')[^']+)';\n/gm, (_, name, from) => {
      pages.push(`const ${name} = lazy(() => import('${from}'));`);
      return '';
    })
    .replace(/^import \{ (AdminDashboard|Transactions) \} from '([^']+)';\n/gm, (_, name, from) => {
      pages.push(`const ${name} = lazy(() => import('${from}').then(m => ({ default: m.${name} })));`);
      return '';
    })
    .replace("import { Suspense } from 'react';", "import { lazy, Suspense } from 'react';")
    .replace('const BASELINE_EXCLUDED_EMAILS', `${pages.join('\n')}\nconst BASELINE_EXCLUDED_EMAILS`);
  fs.writeFileSync(file, rest);
  log('split pages', pages.length);
};

const startApi = async () => {
  const env: Record<string, string> = {
    NODE_ENV: 'test', PORT: '5199', MONGO_URI: E2E_MONGO_URI, JWT_SECRET: E2E_JWT_SECRET, JWT_ISSUER: 'lyra-e2e', JWT_AUDIENCE: 'lyra-e2e',
    CORS_ORIGINS: Object.values(VARIANTS).map(v => `http://localhost:${v.port}`).join(','), RESEND_API_KEY: 're_x', RESEND_BASE_URL: 'http://127.0.0.1:4599',
    FEEDBACK_RECIPIENT_EMAIL: 'team@e2e.invalid', GOOGLE_CLIENT_ID: 'x', E2E_FAKE_GOOGLE: 'true', DEV_AUTH_BYPASS: 'false', APP_URL: 'http://localhost:3181', GEMINI_API_KEY: 'x', CRON_SECRET: 'x', ENABLE_DB_BACKUP: 'false',
  };
  api = spawn('sudo', ['-E', 'systemd-run', '--scope', '--unit=lyra-opening', 'env', ...Object.entries(env).map(([k, v]) => `${k}=${v}`), process.execPath, '-r', 'ts-node/register/transpile-only', 'src/server.ts'], { cwd: path.join(repo, 'server'), stdio: 'ignore' });
  for (let i = 0; i < 240; i += 1) {
    if (await fetch(`${API}/health`).then(r => r.ok, () => false)) {
      return;
    }
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error('measured API did not start');
};

const limitApi = (percent: number) => sh(`sudo systemctl set-property --runtime lyra-opening.scope CPUQuota=${percent}%`);

const call = async (method: string, url: string, token: string, body?: object) => {
  const res = await fetch(`${API}${url}`, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`${method} ${url} ${res.status} ${JSON.stringify(json).slice(0, 300)}`);
  }
  return json.data;
};

const seed = async () => {
  const { token } = await signUpViaApi(uniqueEmail('times'), 'Correct-Horse-42');
  await finishSetupViaApi(token);
  const [account] = await call('GET', '/api/accounts', token);
  const [method] = await call('GET', '/api/payment-methods', token);
  const categories = await call('GET', '/api/categories', token);
  const expense = categories.filter((c: { type: string }) => c.type === 'Expense');
  const income = categories.find((c: { type: string }) => c.type === 'Income');
  const now = new Date();
  const refs = { accountId: account._id, paymentMethodId: method._id };
  const first = await call('POST', '/api/transactions', token, { name: 'coffee', amount: 18, type: 'Expense', date: now.toISOString(), categoryId: expense[0]._id, ...refs });
  const start = new Date(now.getTime() - 200 * 86_400_000).toISOString();
  for (let i = 0; i < 15; i += 1) {
    const isIncome = i === 0;
    await call('POST', '/api/recurring-templates', token, { name: `fixed ${i}`, amount: isIncome ? 14000 : 100 + i, type: isIncome ? 'Income' : 'Expense', frequency: 'Monthly', dayOfMonth: 1 + i, startDate: start, categoryId: isIncome ? income._id : expense[i % expense.length]._id, ...refs });
  }
  for (let i = 0; i < Math.min(8, expense.length); i += 1) {
    await call('POST', '/api/budgets', token, { categoryId: expense[i]._id, year: now.getFullYear(), month: now.getMonth() + 1, limit: 900 });
  }
  const rows = (await db()).collection('transactions');
  const base = await rows.findOne({ _id: objectId(first.transaction._id) });
  const { _id, importFingerprint, ...doc } = base!;
  void _id;
  void importFingerprint;
  await rows.insertMany(Array.from({ length: 420 }, (_, i) => ({ ...doc, name: `row ${i}`, amount: 1000 + i * 7, category: objectId(expense[i % expense.length]._id), date: new Date(now.getTime() - (i % 200) * 86_400_000) })));
  const user = await call('GET', '/api/auth/me', token);
  return { token, user };
};

// Runs in the page from the first moment: when the circles leave, and when nothing is left to load.
const watch = () => {
  const times: Record<string, number> = {};
  Object.assign(window, { __times: times });
  const id = setInterval(() => {
    const root = document.getElementById('root');
    if (!root) return;
    const bones = document.querySelectorAll('.MuiSkeleton-root').length;
    const text = root.textContent ?? '';
    const hasShell = bones > 0 || !!document.querySelector('.MuiCard-root');
    if (root.childElementCount && !times.circles) times.circles = performance.now();
    if (hasShell && !times.shell) times.shell = performance.now();
    if (hasShell && bones > 0) times.bones = performance.now();
    if (hasShell && !bones && text.includes('row ')) {
      times.full ??= performance.now();
    } else {
      delete times.full;
    }
  }, 25);
  setTimeout(() => clearInterval(id), 25_000);
};

const openOnce = async (page: Page, variant: Variant, detail = false) => {
  const started: { url: string; from: number; to?: number }[] = [];
  const t0 = Date.now();
  const onStart = (r: import('@playwright/test').Request) => {
    if (r.url().startsWith(API) && r.method() === 'GET') started.push({ url: r.url().slice(API.length + 4).replace(/[0-9a-f]{24}/g, 'ID').slice(0, 60), from: Date.now() - t0 });
  };
  page.on('request', onStart);
  await page.goto(`http://localhost:${VARIANTS[variant].port}/overview`);
  await page.waitForFunction(() => !!(window as unknown as { __times: { full?: number } }).__times?.full, undefined, { timeout: 25_000 });
  await page.waitForTimeout(700);
  await page.waitForLoadState('networkidle');
  page.off('request', onStart);
  const times = await page.evaluate(() => (window as unknown as { __times: Record<string, number> }).__times);
  if (detail) {
    log(variant, 'requests', started.length, JSON.stringify(started.map(s => `${s.from}ms ${s.url}`)));
    await page.screenshot({ path: test.info().outputPath(`${variant}.png`) });
  }
  await page.waitForTimeout(400);
  return { circles: times.circles, shell: times.shell, full: times.full, count: started.length };
};

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

test.describe('opening times', () => {
  test.beforeAll(async () => {
    test.setTimeout(900_000);
    try {
      sh('npx tsc --noEmit -p client');
      log('types clean');
    } catch (e) {
      const errors = String((e as { stdout?: Buffer }).stdout).split('\n').filter(line => !line.includes('__tests__'));
      log('types outside tests', JSON.stringify(errors));
    }
    sh('git fetch --depth 1 origin main');
    fs.rmSync(old, { recursive: true, force: true });
    fs.mkdirSync(old);
    sh('git archive FETCH_HEAD client | tar -x --strip-components=1 -C client-before');
    if (fs.existsSync(path.join(client, 'node_modules'))) {
      fs.symlinkSync(path.join(client, 'node_modules'), path.join(old, 'node_modules'));
    }
    build(old, VARIANTS.before.dist);
    build(client, VARIANTS.after.dist);
    makeSplitCopy();
    build(split, VARIANTS.split.dist);
    for (const v of Object.values(VARIANTS)) {
      const [js] = fs.readdirSync(path.join(v.dist, 'assets')).filter(f => /^index-.*\.js$/.test(f)).map(f => path.join(v.dist, 'assets', f)).sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
      log('script', path.basename(js), fs.statSync(js).size, 'gzip', sh(`gzip -c ${js} | wc -c`).trim(), 'brotli', brotliCompressSync(fs.readFileSync(js)).length);
      serve(v);
    }
    await startApi();
    session = await seed();
  });

  test.afterAll(async () => {
    servers.forEach(s => s.close());
    try {
      sh('sudo systemctl stop lyra-opening.scope');
    } catch {
      api?.kill();
    }
    fs.rmSync(old, { recursive: true, force: true });
    fs.rmSync(split, { recursive: true, force: true });
    await closeDb();
  });

  for (const cpu of [8]) {
    test(`API at ${cpu}% of a core`, async ({ browser }) => {
      test.setTimeout(900_000);
      limitApi(cpu);
      const pages = {} as Record<Variant, Page>;
      for (const variant of Object.keys(VARIANTS) as Variant[]) {
        const context = await browser.newContext({ viewport: { width: 384, height: 832 }, isMobile: true, hasTouch: true, locale: 'he-IL', timezoneId: 'Asia/Jerusalem' });
        const page = await context.newPage();
        await page.route('https://fonts.g*/**', route => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
        await page.goto(`http://localhost:${VARIANTS[variant].port}/manifest.json`);
        await page.evaluate(([t, u]) => {
          localStorage.setItem('token', t);
          localStorage.setItem('user', u);
          localStorage.setItem('lyra_recurring_banner_dismissed', 'true');
        }, [session.token, JSON.stringify(session.user)] as const);
        await page.addInitScript(watch);
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 80, downloadThroughput: (20 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8 });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 2 });
        pages[variant] = page;
        log(cpu, variant, 'first open', JSON.stringify(await openOnce(page, variant)));
      }
      const results = { before: [], after: [], split: [] } as Record<Variant, Awaited<ReturnType<typeof openOnce>>[]>;
      for (let round = 0; round < 7; round += 1) {
        const order: Variant[] = round % 2 ? ['before', 'after', 'split'] : ['split', 'after', 'before'];
        for (const variant of order) {
          results[variant].push(await openOnce(pages[variant], variant, round === 1));
        }
      }
      for (const variant of Object.keys(VARIANTS) as Variant[]) {
        const r = results[variant];
        const wait = r.map(x => x.full - x.shell);
        log(cpu, variant, JSON.stringify({ circlesStart: Math.round(median(r.map(x => x.circles))), circlesGone: Math.round(median(r.map(x => x.shell))), full: Math.round(median(r.map(x => x.full))), skeletonFor: Math.round(median(wait)), requests: median(r.map(x => x.count)), allFull: r.map(x => Math.round(x.full)) }));
      }
      await Promise.all(Object.values(pages).map(p => p.context().close()));
    });
  }
});
