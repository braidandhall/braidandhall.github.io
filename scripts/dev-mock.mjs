/**
 * Local development helper: a tiny stand-in for the Formspree JSON API plus the Astro dev server.
 *
 *   npm run dev:mock
 *
 * Type these markers anywhere in the "About your project" box to simulate provider behaviour:
 *   [mock-error]       -> HTTP 500 from the provider
 *   [mock-validation]  -> HTTP 422 with a field error on "email"
 *   [mock-network]     -> connection dropped (network failure)
 *   [mock-slow]        -> 3 second delay (to see the pending state)
 * Anything else succeeds. Use dummy data only. Nothing leaves your machine.
 */
import http from 'node:http';
import { spawn } from 'node:child_process';

const MOCK_PORT = 8787;
const SITE_PORT = 4322;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Accept, Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors);
    return res.end();
  }
  if (req.method !== 'POST' || req.url !== '/f/mock') {
    res.writeHead(404, cors);
    return res.end('Not found');
  }
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const raw = Buffer.concat(chunks).toString('latin1');
    const names = [...raw.matchAll(/name="([^"]+)"/g)].map((m) => m[1]);
    const json = (req.headers.accept ?? '').includes('application/json');
    console.log(`[mock-formspree] POST ${json ? '(json)' : '(html)'} fields: ${names.join(', ') || '(urlencoded)'}`);
    const reply = () => {
      if (raw.includes('[mock-network]')) return req.socket.destroy();
      if (raw.includes('[mock-error]')) {
        res.writeHead(500, { ...cors, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Mock provider error' }));
      }
      if (raw.includes('[mock-validation]')) {
        res.writeHead(422, { ...cors, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Validation failed', errors: [{ field: 'email', code: 'TYPE_EMAIL', message: 'should be an email' }] }));
      }
      if (json) {
        res.writeHead(200, { ...cors, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
      }
      res.writeHead(200, { ...cors, 'Content-Type': 'text/html' });
      res.end('<!doctype html><title>Mock Formspree</title><p>Mock: thanks for your submission.</p>');
    };
    raw.includes('[mock-slow]') ? setTimeout(reply, 3000) : reply();
  });
});

server.listen(MOCK_PORT, () => console.log(`[mock-formspree] listening on http://localhost:${MOCK_PORT}/f/mock`));

const site = spawn('npx', ['astro', 'dev', '--port', String(SITE_PORT)], {
  stdio: 'inherit',
  env: { ...process.env, FORMSPREE_DEV_MOCK: `http://localhost:${MOCK_PORT}/f/mock` },
});
const stop = () => {
  server.close();
  site.kill();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
site.on('exit', stop);
