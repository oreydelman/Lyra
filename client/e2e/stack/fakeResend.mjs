import http from 'node:http';

// Stands in for Resend's API: the real email code path runs, and tests read the sent codes here.
export const startFakeResend = port => {
  let emails = [];
  let failNext = 0;

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const reply = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };

    if (req.method === 'POST' && url.pathname === '/emails') {
      let raw = '';
      req.on('data', chunk => (raw += chunk));
      req.on('end', () => {
        if (failNext > 0) {
          failNext -= 1;
          return reply(500, { name: 'application_error', message: 'e2e forced failure' });
        }

        const email = JSON.parse(raw);
        emails.push({ ...email, to: [].concat(email.to), sentAt: Date.now() });

        return reply(200, { id: `e2e-${emails.length}` });
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/__emails') {
      const to = url.searchParams.get('to');
      return reply(200, to ? emails.filter(e => e.to.includes(to)) : emails);
    }

    if (req.method === 'POST' && url.pathname === '/__fail-next') {
      failNext = Number(url.searchParams.get('count') ?? 1);
      return reply(200, { failNext });
    }

    if (req.method === 'DELETE' && url.pathname === '/__emails') {
      emails = [];
      return reply(200, {});
    }

    return reply(404, {});
  });

  return new Promise(resolve => server.listen(port, '127.0.0.1', () => resolve(server)));
};
