#!/usr/bin/env node
/**
 * Post-deploy verification against a live origin. Read-only: it only issues GET requests.
 *
 *   node scripts/check-live.mjs https://braidandhall.uk
 *   node scripts/check-live.mjs https://braidandhall.github.io --no-redirect-checks
 *
 * Checks every public route (status, noindex in the live <head>, canonical), a bogus path
 * (must be a real HTTP 404 with the branded page and noindex), robots.txt, the sitemap (served, listing exactly the public
 * routes, not advertised yet), the share image and touch icon, and - for the apex - the http:// and www redirect chains
 * (single hop, deep link kept).
 */
const base = (process.argv[2] ?? '').replace(/\/$/, '');
const skipRedirects = process.argv.includes('--no-redirect-checks');
if (!/^https:\/\//.test(base)) {
  console.error('Usage: node scripts/check-live.mjs https://<origin> [--no-redirect-checks]');
  process.exit(2);
}
const routes = ['/', '/services/', '/projects/', '/how-we-work/', '/about/', '/contact/', '/privacy/'];
const rows = [];
let failed = 0;
const record = (check, ok, detail = '') => {
  rows.push({ ok, check, detail });
  if (!ok) failed++;
};
const get = (url, opts = {}) => fetch(url, { redirect: 'manual', headers: { 'user-agent': 'braidandhall-live-check' }, ...opts });

async function chain(url, max = 6) {
  const hops = [];
  let current = url;
  for (let i = 0; i < max; i++) {
    const res = await get(current);
    hops.push({ url: current, status: res.status });
    const loc = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && loc) current = new URL(loc, current).href;
    else return { hops, final: res };
  }
  return { hops, final: null };
}

for (const route of routes) {
  try {
    const { hops, final } = await chain(base + route);
    const html = final ? await final.text() : '';
    const head = html.slice(0, html.indexOf('</head>') + 7);
    record(`${route} returns 200`, final?.status === 200 && hops.length === 1, `${hops.map((h) => h.status).join(' > ')}`);
    // SWITCH-ON: when indexing is approved, invert this check (noindex only on the 404 page) and the 404 check below stays.
    record(`${route} has noindex in <head>`, /<meta name="robots" content="noindex">/.test(head));
    record(`${route} has link-preview tags and one JSON-LD block`, head.includes('<meta property="og:image" content="https://braidandhall.uk/og-default-1200x630.png">') && head.includes('<meta name="twitter:card" content="summary_large_image">') && (head.match(/<script type="application\/ld\+json">/g) ?? []).length === 1);
    record(`${route} has no conflicting index directive`, !/<meta[^>]+name="(robots|googlebot)"[^>]+content="[^"]*\b(index|all)\b/i.test(head.replace(/noindex/gi, '')));
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    record(`${route} canonical is on https://braidandhall.uk`, canonical === `https://braidandhall.uk${route}`, canonical ?? 'missing');
    record(`${route} has no mixed content`, !/(src|href|action)="http:\/\//i.test(html));
  } catch (e) {
    record(`${route} reachable`, false, String(e.cause?.code ?? e.message));
  }
}

try {
  const res = await get(`${base}/this-page-does-not-exist-${Date.now()}/`);
  const html = await res.text();
  record('bogus path returns HTTP 404', res.status === 404, `status ${res.status}`);
  record('bogus path serves the branded 404 page', /This page could not be found/.test(html) && /Braid &amp; Hall/.test(html));
  record('bogus path 404 has noindex', /<meta name="robots" content="noindex">/.test(html));
  record('404 page links to Home, Services and Contact', ['href="/"', 'href="/services/"', 'href="/contact/"'].every((h) => html.includes(h)));
  const deep = await get(`${base}/services/nope/deeper/path.html`);
  record('invalid deep URL returns HTTP 404', deep.status === 404, `status ${deep.status}`);
} catch (e) {
  record('404 behaviour checkable', false, String(e.cause?.code ?? e.message));
}

try {
  const robots = await get(`${base}/robots.txt`);
  const txt = await robots.text();
  record('robots.txt is served and crawlable', robots.status === 200 && !/^\s*disallow:\s*\/\s*$/im.test(txt));
  record('robots.txt advertises no sitemap', !/^\s*sitemap:/im.test(txt));
  // SWITCH-ON: when indexing is approved, this becomes "robots.txt advertises the sitemap".
  const sm = await get(`${base}/sitemap.xml`);
  const smText = await sm.text();
  const smLocs = [...smText.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  record('sitemap.xml is served as XML', sm.status === 200 && /xml/.test(sm.headers.get('content-type') ?? ''), `${sm.status} ${sm.headers.get('content-type') ?? ''}`);
  record('sitemap.xml lists exactly the public routes', JSON.stringify(smLocs) === JSON.stringify(routes.map((r) => `https://braidandhall.uk${r}`).sort()), `${smLocs.length} URLs`);
  record('/sitemap-index.xml is not published', (await get(`${base}/sitemap-index.xml`)).status === 404);
  for (const [file, type] of [['/og-default-1200x630.png', 'image/png'], ['/apple-touch-icon.png', 'image/png']]) {
    const r = await get(base + file);
    record(`${file} is served`, r.status === 200 && (r.headers.get('content-type') ?? '').startsWith(type), `${r.status} ${r.headers.get('content-type') ?? ''}`);
  }
  const font = await get(`${base}/fonts/inter-latin-wght-normal.woff2`);
  record('self-hosted font is served', font.status === 200, font.headers.get('content-type') ?? '');
  for (const priv of ['/Lex-Sobrinho.png', '/.env', '/package.json', '/.git/config', '/docs/HANDOVER.md']) {
    record(`${priv} is not published`, (await get(base + priv)).status === 404);
  }
} catch (e) {
  record('robots/assets checkable', false, String(e.cause?.code ?? e.message));
}

if (!skipRedirects) {
  try {
    const host = new URL(base).hostname;
    const http = await chain(`http://${host}/services/`);
    record('http:// deep link reaches https with one redirect', http.hops.length === 2 && http.hops[0].status === 301 && http.hops[1].url === `${base}/services/` && http.final?.status === 200, http.hops.map((h) => `${h.status} ${h.url}`).join(' > '));
    const www = await chain(`https://www.${host}/services/`);
    record('www deep link redirects once to the apex', www.hops.length === 2 && www.hops[0].status === 301 && www.hops[1].url === `${base}/services/` && www.final?.status === 200, www.hops.map((h) => `${h.status} ${h.url}`).join(' > '));
    const httpWww = await chain(`http://www.${host}/services/`);
    record('http://www deep link reaches the apex over https', httpWww.final?.status === 200 && httpWww.hops.at(-1).url === `${base}/services/`, httpWww.hops.map((h) => `${h.status}`).join(' > ') + ` (${httpWww.hops.length - 1} redirect${httpWww.hops.length === 2 ? '' : 's'})`);
  } catch (e) {
    record('redirect chains checkable', false, String(e.cause?.code ?? e.message));
  }
}

for (const r of rows) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.check}${r.detail ? `  [${r.detail}]` : ''}`);
console.log(`\n${rows.length - failed}/${rows.length} live checks passed against ${base}`);
process.exit(failed ? 1 : 0);
