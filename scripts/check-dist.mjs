#!/usr/bin/env node
/**
 * Pre-deploy checks. Walks the real build output in dist/ and exits non-zero on any failure.
 *
 *   npm run build && npm run check
 *
 * What it enforces (see README "Checks"):
 *  - every HTML file carries exactly the noindex robots tag and no conflicting index directive
 *  - robots.txt is crawlable and does not advertise the sitemap; sitemap.xml lists every built page except 404, and nothing else
 *  - canonical URLs, titles, descriptions (and their length), headings, landmarks, skip link, image dimensions and alt text
 *  - the share image and touch icon (the only PNGs allowed) are what the layout says they are, with the og:image and twitter tags
 *  - one JSON-LD block on every page but 404: the business, the website, breadcrumbs, the five named areas, no unreal facts
 *  - the five areas are named only in the JSON-LD and in one visible line on About and Contact: no hidden text, no keywords meta
 *  - internal links and in-page anchors resolve; no mixed content; no third-party hosts
 *  - brand spelling, the exact brand line, all six leadership names and titles
 *  - the six approved leadership portraits are the only portraits, and the published derivatives carry no metadata
 *  - no credentials, private source assets or confidential working material in the output
 *  - the enquiry form is either a valid Formspree endpoint or an honest unavailable state
 *  - the only video is the approved illustrative walkthrough, self-hosted, with controls, no autoplay and a text description
 *  - Home Detailing: the homepage section sits straight after the hero, is named consistently, and links to a worked
 *    example (scope, weekly update, change approval, stage payment) that is labelled fictional and reconciles
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = process.env.DIST_DIR ? resolve(process.env.DIST_DIR) : join(root, 'dist');
const ORIGIN = 'https://braidandhall.uk';

const failures = [];
const warnings = [];
const fail = (where, msg) => failures.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

if (!existsSync(dist)) {
  console.error('dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

/* ------------------------------------------------------------------ helpers */
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist);
const rel = (p) => relative(dist, p).split('\\').join('/');
const htmlFiles = files.filter((f) => extname(f) === '.html');

const routeOf = (file) => {
  const r = rel(file);
  if (r === 'index.html') return '/';
  if (r === '404.html') return null;
  return '/' + r.replace(/index\.html$/, '');
};

/* --------------------------------------------------------- expected content */
const BRAND = 'Braid & Hall';
const CHANGE_TITLE = 'first-fix wiring for four additional socket points';
const BRAND_LINE = 'Home Renovations & Bespoke Detailing';
const CTA = 'Discuss your project';
const OFFICE = '48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland';
const LEADERS = [
  ['Lex Sobrinho', 'Founder & Managing Director'],
  ['Izabela Westfal', 'Technical Director, Structural Engineering'],
  ['Thiago Wondrak', 'Operations Director'],
  ['Peter Szalai', 'Creative Director'],
  ['Zoltan Szalai', 'Construction Director'],
  ['Marcin Weglicki', 'Director of Growth & Partnerships'],
];
const REQUIRED_ROUTES = ['/', '/services/', '/projects/', '/how-we-work/', '/about/', '/contact/', '/privacy/'];
// How many times the privacy page shows "[To be added]" while Lex still has six values to supply (see the privacy check).
const PRIVACY_PLACEHOLDERS_EXPECTED = 6;
// Coverage (Lex, 2026-12-13): running copy says just "Scotland"; these five areas are named in exactly two places, the
// structured data and one visible line on About and Contact. Kept here separately from src/data/site.ts on purpose.
const AREAS = ['Edinburgh', 'East Lothian', 'West Lothian', 'Glasgow', 'Dundee'];
const COVERAGE_LINE = 'We work across Edinburgh, East Lothian, West Lothian, Glasgow and Dundee.';
const AREA_PAGES = ['/about/', '/contact/'];
// The only PNGs the build may publish (Lex approved both from brand/social/ on 2026-12-13): WhatsApp, LinkedIn and Facebook
// do not reliably read SVG or WebP share images. Any other PNG or JPEG still fails. Value is the exact pixel size.
const SHARE_PNGS = new Map([
  ['og-default-1200x630.png', [1200, 630]],
  ['apple-touch-icon.png', [180, 180]],
]);
const SHARE_IMAGE = 'og-default-1200x630.png';
const TOUCH_ICON = 'apple-touch-icon.png';
const SITEMAP = 'sitemap.xml';
const MAX_TITLE = 65; // about 60 is the aim; this is the hard stop
const MAX_DESCRIPTION = 160; // about 155 is the aim
// Structured data must never carry facts that are not real yet. Remove an entry only once the fact is real and published.
const JSONLD_FORBIDDEN_KEYS = ['telephone', 'faxNumber', 'email', 'address', 'location', 'taxID', 'vatID', 'identifier', 'duns', 'leiCode', 'legalName', 'foundingDate', 'sameAs', 'aggregateRating', 'review', 'priceRange', 'award', 'hasCredential', 'memberOf'];

// Material that must never be published until Lex approves it. Remove an entry only after approval.
const CONFIDENTIAL = ['business plan', 'cost target', 'qualification range', 'provisional fee', 'shareholder', 'equity', 'lorem ipsum', 'todo', 'fixme'];
const UNAPPROVED_CLAIMS = [
  'award-winning', 'award winning', 'accredited', 'guarantee', 'warranty', 'testimonial', 'years of experience',
  'fully insured', 'checkatrade', 'federation of master builders', 'niceic', 'trustpilot', '5-star', 'five-star',
];
// Design-stage wording: visualisations come with the agreed design service, not with every enquiry or before any commitment.
const OVERCLAIMED_VISUALS = ['see it before you commit', 'before any commitment starts', 'every design in drawings', 'leading ai-assisted'];
const ALLOWED_HOSTS = new Set(['braidandhall.uk', 'portal.braidandhall.uk', 'formspree.io', 'ico.org.uk', 'www.w3.org']);
const PORTAL_URL = 'https://portal.braidandhall.uk/';
const SECRET_PATTERNS = [
  /gh[pousr]_[A-Za-z0-9]{20,}/, /github_pat_[A-Za-z0-9_]{20,}/, /AKIA[0-9A-Z]{16}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /xox[baprs]-[A-Za-z0-9-]{10,}/,
];

/* ---------------------------------------------------------- dist-level checks */
const names = new Set(files.map(rel));
if (!names.has('404.html')) fail('dist', '404.html is missing');
if (!names.has('robots.txt')) fail('dist', 'robots.txt is missing');
else {
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  if (/^\s*disallow:\s*\/\s*$/im.test(robots)) fail('robots.txt', 'must stay crawlable (no "Disallow: /") so crawlers can read the noindex tag');
  // SWITCH-ON: when indexing is approved, invert this rule so robots.txt must contain "Sitemap: https://braidandhall.uk/sitemap.xml".
  if (/^\s*sitemap:/im.test(robots)) fail('robots.txt', 'must not advertise a sitemap until indexing is approved');
}
for (const n of names) {
  if (/(^|\/)sitemap[^/]*\.xml$/i.test(n) && n !== SITEMAP) fail(n, `only ${SITEMAP} may ship; no other sitemap or sitemap index`);
  if (/\.(png|jpe?g|heic|psd|tiff?|env|md|map)$/i.test(n) && !SHARE_PNGS.has(n)) fail(n, 'unexpected source/private file type in the deploy output');
  if (/(lex-sobrinho|izabela[ _-]?westfal|thiago[ _-]?wondrak|marcin[ _-]?weglicki|zoltan[ _-]?szalai|peter[ _-]?szalai)\.png/i.test(n)) fail(n, 'private source portrait must not be published');
}
for (const need of ['fonts/baskervville-latin-400-normal.woff2', 'fonts/inter-latin-wght-normal.woff2', 'fonts/LICENSE-Baskervville-OFL.txt', 'fonts/LICENSE-Inter-OFL.txt', 'favicon.svg', SHARE_IMAGE, TOUCH_ICON, SITEMAP]) {
  if (!names.has(need)) fail('dist', `${need} is missing`);
}
for (const route of REQUIRED_ROUTES) {
  const f = route === '/' ? 'index.html' : `${route.slice(1)}index.html`;
  if (!names.has(f)) fail('dist', `route ${route} has no ${f}`);
}

// sitemap.xml lists every built page except 404, as absolute URLs with trailing slashes, and nothing else. It ships now but
// is not advertised until indexing is approved (see the robots.txt rule above).
const builtRoutes = htmlFiles.map(routeOf).filter(Boolean);
if (names.has(SITEMAP)) {
  const xml = readFileSync(join(dist, SITEMAP), 'utf8');
  if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail(SITEMAP, 'must start with an XML declaration');
  if (!/<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(xml) || !/<\/urlset>\s*$/.test(xml)) fail(SITEMAP, 'must be a sitemaps.org <urlset> document');
  const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  const urlCount = (xml.match(/<url>/g) ?? []).length;
  if (urlCount !== locs.length || urlCount !== (xml.match(/<\/url>/g) ?? []).length) fail(SITEMAP, 'every <url> needs exactly one <loc>');
  if (new Set(locs).size !== locs.length) fail(SITEMAP, 'lists a URL more than once');
  for (const loc of locs) {
    if (!loc.startsWith(`${ORIGIN}/`) || !loc.endsWith('/') || /[?#\s&<>]/.test(loc)) fail(SITEMAP, `"${loc}" must be an absolute ${ORIGIN}/ URL with a trailing slash and no query or fragment`);
  }
  const want = new Set(builtRoutes.map((r) => ORIGIN + r));
  for (const w of want) if (!locs.includes(w)) fail(SITEMAP, `built page ${w} is missing from the sitemap (add it to \`pages\` in src/data/site.ts)`);
  for (const l of locs) if (!want.has(l)) fail(SITEMAP, `lists ${l}, which is not a built page (the 404 page and anything not built must stay out)`);
}

// Publish approved raster artwork and portraits. Photographs of completed buildings require Braid & Hall's
// involvement and homeowner permission. Record each approved file in docs/IMAGE-SOURCES.md.
const ALLOWED_RASTER = new Set([
  'images/hero-interior-cutaway.webp',
  'media/home-detailing-cutaway-1280.webp',
  'images/home-detailing-cutaway-640.webp', // the hero still at half size, for phones (srcset)
  'images/illustrative-interior-walkthrough-poster.webp', // the walkthrough video's own first frame
  'images/lex-sobrinho-400.webp',
  'images/lex-sobrinho-720.webp',
  'images/izabela-westfal-400.webp',
  'images/izabela-westfal-720.webp',
  'images/thiago-wondrak-400.webp',
  'images/thiago-wondrak-720.webp',
  'images/peter-szalai-400.webp',
  'images/peter-szalai-720.webp',
  'images/zoltan-szalai-400.webp',
  'images/zoltan-szalai-720.webp',
  'images/marcin-weglicki-400.webp',
  'images/marcin-weglicki-720.webp',
]);
for (const n of names) {
  if (/\.(webp|avif|jpe?g|gif|png)$/i.test(n) && !ALLOWED_RASTER.has(n) && !SHARE_PNGS.has(n)) {
    fail(n, 'raster image is not on the approved list (ALLOWED_RASTER in scripts/check-dist.mjs)');
  }
}

// The two share PNGs: real PNGs of the exact size the layout declares, carrying no metadata or Content Credentials.
const PNG_OK_CHUNKS = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'pHYs', 'sRGB', 'gAMA', 'cHRM', 'tRNS']);
for (const [n, [w, h]] of SHARE_PNGS) {
  if (!names.has(n)) continue;
  const buf = readFileSync(join(dist, n));
  if (buf.length < 33 || buf.toString('latin1', 0, 8) !== '\x89PNG\r\n\x1a\n') { fail(n, 'not a valid PNG file'); continue; }
  const dims = [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (dims[0] !== w || dims[1] !== h) fail(n, `is ${dims[0]} x ${dims[1]} px, expected ${w} x ${h}`);
  const chunks = [];
  for (let off = 8; off + 8 <= buf.length; off += 12 + buf.readUInt32BE(off)) chunks.push(buf.toString('ascii', off + 4, off + 8));
  const extra = [...new Set(chunks.filter((c) => !PNG_OK_CHUNKS.has(c)))];
  if (extra.length) fail(n, `contains metadata chunk(s): ${extra.join(', ')}`);
  if (chunks.at(-1) !== 'IEND') fail(n, 'is truncated (no IEND chunk)');
  if (/c2pa|jumb|caBX|Adobe|<x:xmpmeta/i.test(buf.toString('latin1'))) fail(n, 'contains embedded provenance/XMP metadata');
  if (statSync(join(dist, n)).size > 150 * 1024) warn(n, `image is ${(statSync(join(dist, n)).size / 1024).toFixed(0)} KB (budget 150 KB)`);
}

// Video: only original computer-generated clips recorded in docs/IMAGE-SOURCES.md.
const HERO_VIDEO = 'media/home-detailing-cutaway-1280.mp4';
const ALLOWED_VIDEO = new Set(['video/illustrative-interior-walkthrough.mp4', HERO_VIDEO]);
for (const n of names) {
  if (/\.(mp4|webm|mov|m4v|ogv|avi|mkv)$/i.test(n) && !ALLOWED_VIDEO.has(n)) {
    fail(n, 'video is not on the approved list (ALLOWED_VIDEO in scripts/check-dist.mjs)');
  }
}
for (const n of ALLOWED_VIDEO) {
  if (!names.has(n)) continue;
  const f = join(dist, n);
  const buf = readFileSync(f);
  if (buf.toString('ascii', 4, 8) !== 'ftyp') fail(n, 'not a valid MP4 file');
  if (/c2pa|jumb|caBX/i.test(buf.toString('latin1'))) fail(n, 'contains embedded provenance (Content Credentials) metadata');
  if (statSync(f).size > 14 * 1024 * 1024) warn(n, `video is ${(statSync(f).size / 1048576).toFixed(1)} MB (budget 14 MB)`);
}

// Portrait derivatives: valid WebP, no EXIF / XMP / ICC chunks, no embedded Content Credentials.
const portraits = files.filter((f) => /images\/(lex-sobrinho|izabela-westfal|thiago-wondrak|peter-szalai|zoltan-szalai|marcin-weglicki)-\d+\.webp$/.test(rel(f)));
if (!portraits.length) fail('images', 'portrait derivatives are missing');
for (const f of portraits) {
  const buf = readFileSync(f);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    fail(rel(f), 'not a valid WebP file');
    continue;
  }
  let off = 12;
  const chunks = [];
  while (off + 8 <= buf.length) {
    chunks.push(buf.toString('ascii', off, off + 4));
    off += 8 + buf.readUInt32LE(off + 4) + (buf.readUInt32LE(off + 4) % 2);
  }
  const banned = chunks.filter((c) => ['EXIF', 'XMP ', 'ICCP'].includes(c));
  if (banned.length) fail(rel(f), `contains metadata chunk(s): ${banned.join(', ')}`);
  if (/c2pa|jumb|caBX|Adobe|<x:xmpmeta/i.test(buf.toString('latin1'))) fail(rel(f), 'contains embedded provenance/XMP metadata');
}
for (const f of files.filter((f) => /\.(webp|svg|avif)$/.test(f))) {
  if (statSync(f).size > 150 * 1024) warn(rel(f), `image is ${(statSync(f).size / 1024).toFixed(0)} KB (budget 150 KB)`);
}
const jsBytes = files.filter((f) => f.endsWith('.js')).reduce((n, f) => n + statSync(f).size, 0);
if (jsBytes > 30 * 1024) warn('dist', `client JavaScript is ${(jsBytes / 1024).toFixed(1)} KB (budget 30 KB)`);

// Secrets and third-party hosts across every text asset.
for (const f of files.filter((f) => /\.(html|css|js|svg|txt|json|xml)$/.test(f))) {
  const text = readFileSync(f, 'utf8');
  for (const re of SECRET_PATTERNS) if (re.test(text)) fail(rel(f), `looks like a credential (${re})`);
  // Licence text files only mention URLs; they are never loaded, so only resource-bearing files are scanned.
  if (/\.(html|css|js|svg)$/.test(f)) {
    // The JSON-LD block names https://schema.org as its vocabulary. It is not loaded; the block is validated separately below.
    const scanned = text.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
    for (const m of scanned.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
      const host = m[1].toLowerCase();
      if (!ALLOWED_HOSTS.has(host) && !host.endsWith('.braidandhall.uk')) fail(rel(f), `third-party or unexpected host referenced: ${host}`);
    }
  }
  if (/localhost|127\.0\.0\.1/.test(text)) fail(rel(f), 'references localhost (development mock leaked into the build?)');
}

/* ----------------------------------------------------------- structured data */
const urlPaths = (u) => new URL(u).pathname;
function walkJson(node, visit, key = '') {
  visit(node, key);
  if (Array.isArray(node)) node.forEach((n) => walkJson(n, visit, key));
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) walkJson(v, visit, k);
}
function checkJsonLd(where, route, raw, inHead) {
  if (!inHead) fail(where, 'the JSON-LD block must sit in <head>');
  let data;
  try { data = JSON.parse(raw); } catch (e) { fail(where, `JSON-LD does not parse: ${e.message}`); return; }
  if (data['@context'] !== 'https://schema.org') fail(where, 'JSON-LD @context must be https://schema.org');
  const graph = data['@graph'];
  if (!Array.isArray(graph)) { fail(where, 'JSON-LD needs an @graph array'); return; }
  const ofType = (t) => graph.filter((n) => n['@type'] === t);

  // Nothing unreal: no phone, address, company number and so on until they are real; no placeholder text in any value.
  walkJson(data, (node, key) => {
    if (JSONLD_FORBIDDEN_KEYS.includes(key)) fail(where, `JSON-LD must not carry "${key}" until it is real and approved`);
    if (typeof node === 'string' && /\[to be added\]|XXXX|YYYY|\[Company number\]|\[Registered address\]|lorem/i.test(node)) fail(where, `JSON-LD value contains placeholder text: "${node}"`);
    if (typeof node === 'string' && /^https?:\/\//i.test(node) && !(key === '@context' && node === 'https://schema.org')) {
      let u;
      try { u = new URL(node); } catch { fail(where, `JSON-LD has an invalid URL: ${node}`); return; }
      if (u.origin !== ORIGIN) fail(where, `JSON-LD URL is not on ${ORIGIN}: ${node}`);
      else if (['url', 'item'].includes(key) && !builtRoutes.includes(urlPaths(node))) fail(where, `JSON-LD ${key} ${node} is not a built page`);
      else if (['logo', 'image'].includes(key) && !names.has(urlPaths(node).slice(1))) fail(where, `JSON-LD ${key} ${node} is not in the output`);
    }
  });

  // The business.
  const businesses = ofType('HomeAndConstructionBusiness');
  if (businesses.length !== 1) fail(where, `expected one HomeAndConstructionBusiness in the JSON-LD, found ${businesses.length}`);
  const b = businesses[0];
  if (b) {
    if (b.name !== BRAND) fail(where, `JSON-LD business name must be "${BRAND}"`);
    if (b.url !== `${ORIGIN}/`) fail(where, `JSON-LD business url must be ${ORIGIN}/`);
    for (const k of ['logo', 'image']) if (typeof b[k] !== 'string' || !b[k]) fail(where, `JSON-LD business has no ${k}`);
    if (b.image !== `${ORIGIN}/${SHARE_IMAGE}`) fail(where, 'JSON-LD business image must be the share image');
    if (b.logo !== `${ORIGIN}/${TOUCH_ICON}`) fail(where, 'JSON-LD business logo must be the touch icon (the approved logo mark)');
    if (typeof b.description !== 'string' || b.description.length < 50 || b.description.length > 300) fail(where, 'JSON-LD business description is missing or not 50 to 300 characters');
    const served = Array.isArray(b.areaServed) ? b.areaServed.map((a) => a?.name) : [];
    if (JSON.stringify(served) !== JSON.stringify(AREAS)) fail(where, `JSON-LD areaServed must be exactly ${AREAS.join(', ')} in that order; found ${served.join(', ') || 'nothing'}`);
    for (const a of b.areaServed ?? []) if (!['City', 'AdministrativeArea'].includes(a?.['@type'])) fail(where, `areaServed "${a?.name}" needs an @type of City or AdministrativeArea`);
  }

  // The website.
  const sites = ofType('WebSite');
  if (sites.length !== 1 || sites[0].name !== BRAND || sites[0].url !== `${ORIGIN}/`) fail(where, `JSON-LD needs one WebSite named "${BRAND}" at ${ORIGIN}/`);

  // Breadcrumbs: inner pages only, Home then this page, ending on this page's own canonical URL.
  const crumbs = ofType('BreadcrumbList');
  if (route === '/') {
    if (crumbs.length) fail(where, 'the home page must not have a BreadcrumbList');
  } else if (crumbs.length !== 1) {
    fail(where, `expected one BreadcrumbList, found ${crumbs.length}`);
  } else {
    const items = crumbs[0].itemListElement ?? [];
    if (items.length !== 2 || items.some((it, i) => it['@type'] !== 'ListItem' || it.position !== i + 1 || !it.name)) fail(where, 'BreadcrumbList must be Home then this page, as ListItems numbered from 1, each with a name');
    else if (items[0].item !== `${ORIGIN}/` || items[1].item !== ORIGIN + route) fail(where, `BreadcrumbList must run from ${ORIGIN}/ to ${ORIGIN + route}`);
  }
  const known = new Set(['HomeAndConstructionBusiness', 'WebSite', 'BreadcrumbList']);
  for (const n of graph) if (!known.has(n['@type'])) fail(where, `unexpected JSON-LD type "${n['@type']}"`);
}

/* ------------------------------------------------------------- per-page checks */
const pages = new Map(); // route -> { root, ids }
const titlesSeen = new Map(); // title -> files, so no two pages share one
const descriptionsSeen = new Map();
for (const file of htmlFiles) {
  const where = rel(file);
  const html = readFileSync(file, 'utf8');
  const doc = parse(html, { comment: false });
  const route = routeOf(file);
  const is404 = where === '404.html';
  pages.set(route ?? '/404.html', { doc, ids: new Set(doc.querySelectorAll('[id]').map((n) => n.getAttribute('id'))) });

  // --- noindex (the hard requirement)
  // SWITCH-ON: when indexing is approved, invert this block: noindex only on 404.html, and no robots noindex anywhere else.
  const head = doc.querySelector('head');
  if (!head) { fail(where, 'no <head>'); continue; }
  const robotsMetas = head.querySelectorAll('meta').filter((m) => /^(robots|googlebot|bingbot|slurp)$/i.test(m.getAttribute('name') ?? ''));
  const robotsOnly = robotsMetas.filter((m) => /^robots$/i.test(m.getAttribute('name')));
  if (robotsOnly.length !== 1) fail(where, `expected exactly one <meta name="robots">, found ${robotsOnly.length}`);
  for (const m of robotsMetas) {
    const tokens = (m.getAttribute('content') ?? '').toLowerCase().split(/[\s,]+/).filter(Boolean);
    if (!tokens.includes('noindex')) fail(where, `<meta name="${m.getAttribute('name')}"> lacks noindex (content="${m.getAttribute('content')}")`);
    for (const bad of ['index', 'all']) if (tokens.includes(bad)) fail(where, `conflicting index directive "${bad}" in <meta name="${m.getAttribute('name')}">`);
  }
  if (robotsOnly[0] && robotsOnly[0].getAttribute('content') !== 'noindex') warn(where, `robots content is "${robotsOnly[0].getAttribute('content')}", expected exactly "noindex"`);
  if (head.querySelectorAll('meta[http-equiv]').some((m) => /x-robots-tag/i.test(m.getAttribute('http-equiv') ?? ''))) fail(where, 'X-Robots-Tag meta found; use only the robots meta');
  if (!/<meta name="robots" content="noindex">/i.test(html)) fail(where, 'serialised HTML does not contain the exact tag <meta name="robots" content="noindex">');
  if (/<meta[^>]+name=["']robots["'][^>]*>/i.test(html.slice(html.indexOf('</head>')))) fail(where, 'robots meta found outside <head>');

  // --- document basics
  if (doc.querySelector('html')?.getAttribute('lang') !== 'en-GB') fail(where, 'html lang must be en-GB');
  const title = doc.querySelector('title')?.text.trim();
  if (!title) fail(where, 'missing <title>');
  else if (!title.includes(BRAND) && !is404) fail(where, `title does not mention ${BRAND}`);
  else if (title.length > MAX_TITLE) fail(where, `title is ${title.length} characters (aim for about 60, never over ${MAX_TITLE}): "${title}"`);
  const desc = head.querySelector('meta[name="description"]')?.getAttribute('content');
  if (!desc || desc.length < 50) fail(where, 'meta description missing or too short');
  else if (desc.length > MAX_DESCRIPTION) fail(where, `meta description is ${desc.length} characters (aim for about 155, never over ${MAX_DESCRIPTION})`);
  if (title) (titlesSeen.get(title) ?? titlesSeen.set(title, []).get(title)).push(where);
  if (desc) (descriptionsSeen.get(desc) ?? descriptionsSeen.set(desc, []).get(desc)).push(where);
  if (head.querySelector('meta[name="keywords"]')) fail(where, 'meta keywords is ignored by search engines and reads as stuffing; remove it');
  const canon = head.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (is404) { if (canon) fail(where, '404 page must not declare a canonical URL'); }
  else if (canon !== ORIGIN + route) fail(where, `canonical is "${canon}", expected "${ORIGIN + route}"`);
  if (!head.querySelector('link[rel="icon"]')) fail(where, 'no favicon link');

  // --- link previews and touch icon (every page, 404 included)
  const metaContent = (sel) => head.querySelector(sel)?.getAttribute('content');
  if (metaContent('meta[property="og:image"]') !== `${ORIGIN}/${SHARE_IMAGE}`) fail(where, `og:image must be ${ORIGIN}/${SHARE_IMAGE}`);
  if (metaContent('meta[property="og:image:width"]') !== String(SHARE_PNGS.get(SHARE_IMAGE)[0]) || metaContent('meta[property="og:image:height"]') !== String(SHARE_PNGS.get(SHARE_IMAGE)[1])) fail(where, 'og:image:width and og:image:height must match the share image');
  if (metaContent('meta[property="og:image:type"]') !== 'image/png') fail(where, 'og:image:type must be image/png');
  if ((metaContent('meta[property="og:image:alt"]') ?? '').trim().length < 20) fail(where, 'og:image:alt is missing or too short');
  if (metaContent('meta[name="twitter:card"]') !== 'summary_large_image') fail(where, 'twitter:card must be summary_large_image');
  if (head.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') !== `/${TOUCH_ICON}`) fail(where, `apple-touch-icon link must point to /${TOUCH_ICON}`);

  // --- structured data: one block on every page but the 404
  const ldBlocks = doc.querySelectorAll('script[type="application/ld+json"]');
  if (is404) {
    if (ldBlocks.length) fail(where, 'the 404 page must not carry structured data');
  } else if (ldBlocks.length !== 1) {
    fail(where, `expected exactly one JSON-LD block, found ${ldBlocks.length}`);
  } else {
    checkJsonLd(where, route, ldBlocks[0].text, ldBlocks[0].parentNode?.tagName?.toLowerCase() === 'head');
  }

  // --- landmarks, skip link, headings
  if (doc.querySelectorAll('main').length !== 1) fail(where, 'expected exactly one <main>');
  if (!doc.querySelector('header.site-header') || !doc.querySelector('footer.site-footer')) fail(where, 'missing shared header or footer');
  if (doc.querySelector('header .wordmark-descriptor')?.text.trim() !== BRAND_LINE) fail(where, `header must contain the exact brand line "${BRAND_LINE}"`);
  if (doc.querySelector('footer .footer-brand p')?.text.trim() !== BRAND_LINE) fail(where, `footer must contain the exact brand line "${BRAND_LINE}"`);
  const skip = doc.querySelector('a.skip-link');
  if (!skip || skip.getAttribute('href') !== '#main' || !doc.querySelector('main#main')) fail(where, 'skip link or main#main target missing');
  const nav = doc.querySelectorAll('nav');
  for (const n of nav) if (!n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby')) fail(where, 'a <nav> has no accessible name');
  const headings = doc.querySelectorAll('h1,h2,h3,h4,h5,h6').map((h) => ({ level: Number(h.tagName[1]), text: h.text.trim() }));
  if (headings.filter((h) => h.level === 1).length !== 1) fail(where, `expected exactly one <h1>, found ${headings.filter((h) => h.level === 1).length}`);
  let prev = 0;
  for (const h of headings) {
    if (prev === 0 && h.level !== 1) fail(where, `first heading is h${h.level}, expected h1`);
    if (prev && h.level > prev + 1) fail(where, `heading level jumps from h${prev} to h${h.level} at "${h.text.slice(0, 40)}"`);
    if (!h.text) fail(where, `empty h${h.level}`);
    prev = h.level;
  }

  // --- ids unique, aria references resolve
  const idList = doc.querySelectorAll('[id]').map((n) => n.getAttribute('id'));
  const dupes = idList.filter((id, i) => idList.indexOf(id) !== i);
  if (dupes.length) fail(where, `duplicate id(s): ${[...new Set(dupes)].join(', ')}`);
  const idSet = new Set(idList);
  for (const n of doc.querySelectorAll('[aria-labelledby],[aria-describedby],[aria-controls]')) {
    for (const attr of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      for (const ref of (n.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)) {
        if (!idSet.has(ref)) fail(where, `${attr}="${ref}" points to a missing id`);
      }
    }
  }

  // --- images
  for (const img of doc.querySelectorAll('img')) {
    const src = img.getAttribute('src') ?? '';
    if (!img.hasAttribute('alt')) fail(where, `<img src="${src}"> has no alt attribute`);
    if (!img.getAttribute('width') || !img.getAttribute('height')) fail(where, `<img src="${src}"> lacks width/height (layout stability)`);
    if (/^https?:/i.test(src)) fail(where, `<img> loads from a third party: ${src}`);
    if (!existsSync(join(dist, src.replace(/^\//, '')))) fail(where, `<img src="${src}"> not found in output`);
    for (const cand of (img.getAttribute('srcset') ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean)) {
      if (/^https?:/i.test(cand)) fail(where, `<img srcset> loads from a third party: ${cand}`);
      else if (!names.has(cand.replace(/^\//, ''))) fail(where, `<img srcset> candidate ${cand} not found in output`);
    }
  }
  for (const img of doc.querySelectorAll('img[loading="lazy"]')) if (img.closest?.('.hero-media')) fail(where, 'hero image must not be lazy-loaded');

  // --- video: self-hosted, user-controlled, described in text
  for (const el of doc.querySelectorAll('iframe,embed,object')) fail(where, `<${el.tagName.toLowerCase()}> embeds an external player or document; host media on this site instead`);
  for (const v of doc.querySelectorAll('video')) {
    const heroFigure = where === 'index.html' ? v.closest('figure[data-hero-cutaway]') : null;
    if (heroFigure) {
      const toggle = heroFigure.querySelector('button.hero-motion-toggle');
      if (!toggle?.getAttribute('aria-label') || !toggle.hasAttribute('hidden')) {
        fail(where, 'hero animation needs a labelled pause control that starts hidden');
      }
      if (!heroFigure.querySelector('img[alt]') || !heroFigure.getAttribute('aria-label')) {
        fail(where, 'hero animation needs a still fallback and a text description');
      }
      if (!v.hasAttribute('muted') || !v.hasAttribute('playsinline') || !v.hasAttribute('loop') ||
          !v.hasAttribute('hidden') || v.getAttribute('aria-hidden') !== 'true' || v.getAttribute('preload') !== 'none') {
        fail(where, 'hero animation must start hidden, muted, inline and unloaded');
      }
      if (v.getAttribute('data-src') !== `/${HERO_VIDEO}` || v.hasAttribute('src') || v.querySelector('source')) {
        fail(where, 'hero animation must use its approved source only after the motion preference check');
      }
    } else {
      if (!v.hasAttribute('controls')) fail(where, '<video> has no visible controls');
      if (!(v.getAttribute('aria-describedby') ?? '').trim()) fail(where, '<video> needs a text description (aria-describedby)');
      // The walkthrough is 8 MB: it must wait for the visitor to press play, and show its own first frame until then.
      if (v.getAttribute('preload') !== 'none') fail(where, '<video> must use preload="none" so the file is fetched only when played');
      const poster = v.getAttribute('poster');
      if (!poster) fail(where, '<video> needs a poster image (preload="none" would otherwise show an empty box)');
      else if (!names.has(poster.replace(/^\//, ''))) fail(where, `<video poster="${poster}"> not found in output`);
    }
    if (v.hasAttribute('autoplay')) fail(where, '<video> must not use the autoplay attribute');
    if (!v.getAttribute('width') || !v.getAttribute('height')) fail(where, '<video> lacks width/height (layout stability)');
    const srcs = [v.getAttribute(heroFigure ? 'data-src' : 'src'), ...v.querySelectorAll('source').map((s) => s.getAttribute('src'))].filter(Boolean);
    if (!srcs.length) fail(where, '<video> has no source');
    for (const s of srcs) {
      if (/^https?:/i.test(s)) fail(where, `<video> loads from a third party: ${s}`);
      else if (!ALLOWED_VIDEO.has(s.replace(/^\//, ''))) fail(where, `<video src="${s}"> is not an approved video`);
      else if (!names.has(s.replace(/^\//, ''))) fail(where, `<video src="${s}"> not found in output`);
    }
  }

  // --- mixed content / external scripts
  for (const el of doc.querySelectorAll('[src],[href],[action]')) {
    for (const attr of ['src', 'href', 'action']) {
      const v = el.getAttribute(attr);
      if (v && /^http:\/\//i.test(v)) fail(where, `mixed/insecure URL in ${attr}: ${v}`);
    }
  }
  for (const s of doc.querySelectorAll('script[src]')) if (/^https?:/i.test(s.getAttribute('src'))) fail(where, `external script: ${s.getAttribute('src')}`);

  // --- visible text checks (brand, claims, confidentiality)
  const textDoc = parse(html);
  textDoc.querySelectorAll('script,style,svg').forEach((n) => n.remove());
  const visible = textDoc.querySelector('body')?.text.replace(/\s+/g, ' ') ?? '';
  const searchable = `${visible} ${title ?? ''} ${desc ?? ''}`;
  if (/\bbraid\s+(and|\+)\s+hall\b/i.test(searchable) || /braid&(amp;)?hall/i.test(searchable) || /\bBraid\s*&\s*hall\b/.test(searchable) || /\bbraid\s*&\s*Hall\b/.test(searchable)) {
    fail(where, `brand misspelt; must always be "${BRAND}"`);
  }
  const lower = searchable.toLowerCase();
  for (const term of CONFIDENTIAL) if (lower.includes(term)) fail(where, `confidential/working term published: "${term}"`);
  for (const term of UNAPPROVED_CLAIMS) if (lower.includes(term)) fail(where, `unapproved claim term published: "${term}" (remove until Lex approves)`);
  for (const term of OVERCLAIMED_VISUALS) if (lower.includes(term)) fail(where, `visualisation claim implies every design is visualised before commitment: "${term}"`);
  for (const m of searchable.matchAll(/home[\s-]*detailing/gi)) if (m[0] !== 'Home Detailing') fail(where, `approach must always be written "Home Detailing", found "${m[0]}"`);

  // --- links
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (!href || /^(mailto:|tel:)/i.test(href)) continue;
    if (/^https?:\/\//i.test(href)) {
      const host = new URL(href).hostname;
      if (!ALLOWED_HOSTS.has(host)) fail(where, `link to unexpected external host: ${href}`);
      continue;
    }
    if (href.startsWith('#')) {
      if (href.length > 1 && !idSet.has(href.slice(1))) fail(where, `in-page anchor ${href} has no target`);
      continue;
    }
    if (!href.startsWith('/')) { fail(where, `relative link "${href}" (use clean root-relative URLs)`); continue; }
    const [path, hash] = href.split('#');
    const clean = path.split('?')[0];
    const target = clean === '/' ? 'index.html' : clean.endsWith('/') ? `${clean.slice(1)}index.html` : clean.slice(1);
    if (!names.has(target)) fail(where, `broken internal link ${href}`);
    else if (hash && target.endsWith('.html')) {
      const tdoc = parse(readFileSync(join(dist, target), 'utf8'));
      if (!tdoc.querySelector(`[id="${hash}"]`)) fail(where, `link ${href}: anchor #${hash} not found on target page`);
    }
    if (clean !== '/' && !clean.endsWith('/') && !/\.[a-z0-9]+$/i.test(clean)) warn(where, `link ${href} lacks a trailing slash`);
  }
  // Main navigation labels must match pages that exist.
  const mainNav = doc.querySelector('nav[aria-label="Main"]');
  if (!mainNav) fail(where, 'main navigation missing');
  else {
    if (!mainNav.querySelector(`a[href="/contact/"].btn--primary`)) fail(where, 'primary CTA missing from the masthead');
    if (!mainNav.querySelector(`a[href="${PORTAL_URL}"]`)) fail(where, `client portal login (${PORTAL_URL}) missing from the masthead`);
  }
  const ctas = doc.querySelectorAll('a.btn--primary').filter((a) => /discuss|send|home/i.test(a.text));
  for (const a of ctas) if (/discuss/i.test(a.text) && a.text.trim() !== CTA) fail(where, `CTA wording is "${a.text.trim()}", expected "${CTA}"`);
  if (!is404 && !doc.querySelector('footer a[href="/privacy/"]')) fail(where, 'footer does not link to the privacy policy');
  const footerText = doc.querySelector('footer.site-footer')?.text.replace(/\s+/g, ' ') ?? '';
  if (!footerText.includes(OFFICE)) fail(where, `footer does not show the office address "${OFFICE}"`);
  if (!/Company registration number/.test(footerText)) fail(where, 'footer does not show the company registration number line');
  if (/\[to be added\]/i.test(footerText) && where === 'index.html') warn(where, 'company registration number is still a placeholder ("[to be added]") in the footer');
  // Coverage: "Scotland" in running copy, never "all of", "across", "throughout" or "nationwide" Scotland. The five areas Lex named
  // (2026-12-13) appear in the JSON-LD and in one plain visible line on About and Contact, and nowhere else: not in titles,
  // descriptions, alt text, attributes, hidden elements or a keywords meta.
  if (/\ball of Scotland\b|\bacross (?:all of )?Scotland\b|\bthroughout Scotland\b|\bnationwide\b/i.test(visible)) fail(where, 'coverage wording must stay "Scotland" plus the five named areas (no "all of", "across", "throughout" or "nationwide" Scotland)');
  const coverageLines = doc.querySelectorAll('.coverage-line');
  if (!AREA_PAGES.includes(route)) {
    if (coverageLines.length) fail(where, 'the coverage line belongs only on About and Contact');
  } else if (coverageLines.length !== 1) {
    fail(where, `expected exactly one visible coverage line, found ${coverageLines.length}`);
  } else {
    const line = coverageLines[0];
    if (line.text.replace(/\s+/g, ' ').trim() !== COVERAGE_LINE) fail(where, `the coverage line must read exactly "${COVERAGE_LINE}"`);
    for (let n = line; n && n.tagName; n = n.parentNode) {
      const style = (n.getAttribute?.('style') ?? '').replace(/\s+/g, '').toLowerCase();
      if (n.hasAttribute?.('hidden') || n.getAttribute?.('aria-hidden') === 'true' || n.classList?.contains('visually-hidden') ||
          /display:none|visibility:hidden|opacity:0|font-size:0|left:-|top:-|text-indent:-|clip/.test(style)) {
        fail(where, 'the coverage line must be plainly visible: no hidden, aria-hidden, visually-hidden or off-screen styling');
        break;
      }
    }
  }
  {
    const rest = parse(html);
    rest.querySelectorAll('script[type="application/ld+json"], .coverage-line').forEach((n) => n.remove());
    const named = [...new Set(rest.toString().match(/Edinburgh|Lothian|Dundee/gi) ?? [])];
    if (named.length) fail(where, `the named areas (${named.join(', ')}) appear outside the coverage line and the structured data; no hidden text, keyword blocks or extra mentions`);
  }
  if (/socket outlets|extra sockets|double socket|supply and fit four/i.test(visible)) fail(where, 'stale Change 01 scope wording (supply and fit of socket outlets); Change 01 is first-fix wiring for four additional socket points only');

  // --- per-route content
  if (route === '/') {
    const homepageTitle = `${BRAND} | ${BRAND_LINE}`;
    if (title !== homepageTitle) fail(where, `homepage title must be "${homepageTitle}"`);
    if (head.querySelector('meta[property="og:title"]')?.getAttribute('content') !== homepageTitle) fail(where, `homepage sharing title must be "${homepageTitle}"`);
    if (!/Home extensions and renovations, carefully managed\./.test(doc.querySelector('h1')?.text ?? '')) fail(where, 'homepage h1 differs from the approved hero heading');
    if (!doc.querySelector('a[href="/about/#leadership-team"]')) fail(where, 'homepage must link to the Leadership Team');

    // Home Detailing: straight after the hero and ahead of the two service routes.
    const hd = doc.querySelector('section#home-detailing');
    if (!hd) fail(where, 'homepage is missing the Home Detailing section (#home-detailing)');
    else {
      const sections = doc.querySelectorAll('main section');
      const hero = sections.findIndex((n) => n.classList.contains('hero'));
      const hdAt = sections.findIndex((n) => n.getAttribute('id') === 'home-detailing');
      const routesAt = sections.findIndex((n) => n.getAttribute('aria-labelledby') === 'routes-heading');
      if (hero !== 0 || hdAt !== 1) fail(where, 'the Home Detailing section must come immediately after the hero');
      if (routesAt !== -1 && hdAt > routesAt) fail(where, 'the Home Detailing section must come before the two service routes');
      if (hd.querySelector('h2')?.text.trim() !== 'Home Detailing by Braid & Hall') fail(where, 'Home Detailing section heading must be "Home Detailing by Braid & Hall"');
      const cta = hd.querySelectorAll('a').find((a) => a.text.trim() === 'See a sample project update');
      if (!cta) fail(where, 'Home Detailing section has no "See a sample project update" link');
      else if (!/^\/how-we-work\/#example-/.test(cta.getAttribute('href') ?? '')) fail(where, 'the sample update link must deep-link to the worked example on How We Work');
      if (cta?.classList.contains('btn--primary')) fail(where, 'the sample update link must not compete with the primary enquiry action');
      const offers = hd.querySelectorAll('h3').map((h) => h.text.trim());
      if (!offers.includes('Managed Build') || !offers.includes('Bespoke Home Detailing')) fail(where, 'the homepage must name both Home Detailing offers');
      if (!hd.querySelector('a[href="/services/#bespoke-home-detailing"]')) fail(where, 'the homepage must link to the optional detailing scope');
      const junction = hd.querySelector('figure');
      if (!junction?.querySelector('svg[role="img"] title') || !/illustrative drawing/i.test(junction?.querySelector('figcaption')?.text ?? '')) {
        fail(where, 'the homepage must show the labelled, accessible illustrative junction drawing');
      }
      if (!junction?.querySelector('a[href="/projects/#glazing-stone-detail"]')) fail(where, 'the drawing must link to the checks for the illustrated junction');
    }
  }
  if (route === '/' || route === '/about/') {
    for (const [name, role] of LEADERS) {
      if (!visible.includes(name)) fail(where, `leadership name missing: ${name}`);
      if (!visible.includes(role)) fail(where, `leadership title missing or altered: ${role}`);
    }
    const cards = doc.querySelectorAll('.person');
    const order = cards.map((c) => c.querySelector('h3,h4')?.text.trim());
    if (JSON.stringify(order) !== JSON.stringify(LEADERS.map((l) => l[0]))) fail(where, `leadership order is ${order.join(', ')}; expected ${LEADERS.map((l) => l[0]).join(', ')}`);
    if (cards.length !== LEADERS.length) fail(where, `expected ${LEADERS.length} leadership cards, found ${cards.length}`);
    const real = cards.filter((c) => c.querySelector('img'));
    if (real.length > LEADERS.length) fail(where, `only the ${LEADERS.length} approved leadership portraits may be published; found ${real.length}`);
    for (const c of real) if (!/lex-sobrinho|izabela-westfal|thiago-wondrak|peter-szalai|zoltan-szalai|marcin-weglicki/.test(c.querySelector('img').getAttribute('src'))) fail(where, 'a portrait other than the approved ones is published');
    for (const c of cards.filter((c) => !c.querySelector('img'))) {
      const tile = c.querySelector('.portrait--placeholder');
      if (!tile || tile.getAttribute('aria-hidden') !== 'true') fail(where, 'placeholder tile missing or not decorative for assistive technology');
    }
    for (const c of cards) if (!c.querySelector('h3,h4')?.text.trim()) fail(where, 'leadership card name is not HTML heading text');
  }
  if (route === '/privacy/') {
    if (/To be confirmed|Draft pending/i.test(visible)) fail(where, 'privacy page still contains draft or "to be confirmed" markers');
    if (!doc.querySelector('a[href="/contact/?subject=privacy"]')) fail(where, 'privacy page must direct privacy requests to the webform');
    if (!doc.querySelector('a[href="mailto:privacy@braidandhall.uk"]')) fail(where, 'privacy page must link to privacy@braidandhall.uk');
    if (/\b(Ltd|Limited)\b/.test(visible)) fail(where, 'the business is "Braid & Hall" only, never "Ltd" or "Limited" (the company is not registered yet)');
    if (html.includes('<!--')) fail(where, 'privacy page source must not contain HTML comments');
    for (const t of doc.querySelectorAll('table')) if (!t.querySelector('thead th')) fail(where, 'a table in the privacy notice has no header cells');
    // Until Lex supplies the real values, the notice shows "[To be added]" (square brackets included) in six
    // places: the company number, registered address and ICO registration number in "Who we are"; the provider that
    // holds our quotes and contracts (table of who we share information with); ImprovMX's and 123-reg's safeguards
    // ("Where it's processed"); and ImprovMX's retention period (retention table). The check expects exactly six, so
    // a placeholder that is lost, or one that is added without being listed here, fails the build. When Lex supplies
    // a value, or says a row goes, lower PRIVACY_PLACEHOLDERS_EXPECTED in the same change. It also still warns about
    // the brief's three named placeholders and the old staging dummies XXXX and YYYY, in case either comes back. None
    // is ever filled from the office address or the footer's company number. They only warn here, so they are hard
    // to miss before go-live.
    const placeholderCount = visible.split('[To be added]').length - 1;
    if (placeholderCount !== PRIVACY_PLACEHOLDERS_EXPECTED) fail(where, `privacy notice shows "[To be added]" ${placeholderCount} time(s); expected ${PRIVACY_PLACEHOLDERS_EXPECTED} (company number, registered address and ICO registration number; the provider that holds our quotes and contracts; ImprovMX's and 123-reg's safeguards; ImprovMX's retention period)`);
    if (placeholderCount > 0) warn(where, `privacy notice still shows "[To be added]" in ${placeholderCount} place(s): company number, registered address, ICO registration number, the provider that holds our quotes and contracts, ImprovMX's and 123-reg's safeguards, and ImprovMX's retention period (Lex to supply)`);
    for (const p of ['[Company number]', '[Registered address]', '[ICO registration number]']) {
      if (visible.includes(p)) warn(where, `privacy notice still shows the placeholder ${p} (Lex to supply)`);
    }
    for (const dummy of ['XXXX', 'YYYY']) {
      if (visible.includes(dummy)) warn(where, `privacy notice still shows the staging dummy value ${dummy}; replace it with the real value before this goes live`);
    }
  }
  if (route === '/about/' && !doc.querySelector('#leadership-team')) fail(where, '#leadership-team anchor missing');
  if (route === '/services/') {
    const detailing = doc.querySelector('#bespoke-home-detailing');
    for (const id of ['design-and-build', 'build-from-your-plans']) {
      if (!detailing?.querySelector(`a[href="#${id}"]`)) fail(where, `the optional bespoke detailing service must be available on the ${id} route`);
    }
    if (!/fixed fee for the defined detailing work/i.test(detailing?.text ?? '')) fail(where, 'the bespoke detailing section must explain how the additional work is priced');
  }
  if (route === '/projects/') {
    const briefs = doc.querySelectorAll('.brief');
    if (!briefs.length || briefs.some((b) => !/illustrative brief/i.test(b.querySelector('.tag')?.text ?? ''))) fail(where, 'every project example must be tagged "Illustrative brief" while none is a real completed project');
    if (doc.querySelector('video') && !/not a Braid & Hall project/i.test(visible)) fail(where, 'the illustrative video must be labelled as not a Braid & Hall project');
    const rear = doc.querySelector('#rear-kitchen-extension');
    if (!rear) fail(where, 'rear kitchen extension brief missing');
    else {
      if (!rear.querySelector('a[href="/how-we-work/#examples"]')) fail(where, 'the rear kitchen extension brief must link to the worked example on How We Work');
      if (!rear.querySelector('#glazing-stone-detail')) fail(where, 'the rear kitchen extension brief must explain one physical detail (#glazing-stone-detail)');
      if (!rear.querySelector('svg[role="img"] title')) fail(where, 'the junction drawing needs an accessible title');
      if (rear.querySelectorAll('.detail-check li').length < 3) fail(where, 'the detail needs at least three named checks');
      if (!rear.querySelector('.detail-check a[href="/how-we-work/#example-payment"]')) fail(where, 'the detail check must link to the stage payment record');
    }
    if (!/Project Examples/.test(visible)) warn(where, 'page is not labelled "Project Examples" (only valid once approved case studies exist)');
  }
  if (route === '/how-we-work/') {
    if (!doc.querySelector('#faq')) fail(where, 'FAQ section missing from How We Work');
    for (const id of ['home-detailing', 'examples', 'example-scope', 'example-weekly-update', 'example-change', 'example-payment']) {
      if (!doc.querySelector(`#${id}`)) fail(where, `#${id} is missing from How We Work`);
    }
    const records = doc.querySelectorAll('.doc');
    if (records.length !== 4) fail(where, `expected four labelled records in the worked example (scope, weekly update, change approval, stage payment), found ${records.length}`);
    if (records.some((r) => !/fictional example/i.test(r.querySelector('.doc-head .tag')?.text ?? ''))) fail(where, 'a record in the worked example is missing its fictional example label');
    if (doc.querySelectorAll('.practice, #home-detailing dl > div').length < 5) fail(where, 'What Home Detailing looks like in practice needs its five rows');

    const exampleRoot = doc.querySelector('#examples');
    const exampleText = (exampleRoot?.text ?? '').replace(/\s+/g, ' ');
    if (!/fictional example/i.test(exampleRoot?.querySelector('.example-notice strong')?.text ?? '')) fail(where, 'the worked example needs one prominent "Fictional example" label');
    if (!/excluding VAT/i.test(exampleText)) fail(where, 'the worked example must state its VAT basis (all amounts excluding VAT)');
    if (/\bincluding VAT\b|\binc\.? VAT\b/i.test(exampleText)) fail(where, 'the worked example mixes VAT bases; every amount must be excluding VAT');
    for (const kind of ['scope', 'allowance', 'excluded']) {
      if (!doc.querySelector(`#example-scope .kind--${kind}`)) fail(where, `scope extract shows no "${kind}" line`);
    }
    const at = (id) => (doc.querySelector(`#${id}`)?.text ?? '').replace(/\s+/g, ' ');
    if (!/Change 01/.test(at('example-weekly-update')) || !/awaiting your approval/i.test(at('example-weekly-update'))) fail(where, 'the weekly update must show Change 01 as awaiting approval');
    // Change 01 is first-fix wiring only. The work that is priced, approved, completed, evidenced and invoiced must be the same.
    for (const id of ['example-weekly-update', 'example-change', 'example-payment']) {
      if (!at(id).toLowerCase().includes(CHANGE_TITLE)) fail(where, `#${id} must name Change 01 as "${CHANGE_TITLE}"`);
    }
    if (/approved by the homeowner|week 7 approval/i.test(at('example-weekly-update'))) fail(where, 'the week 6 update must show Change 01 as pending, not approved');
    if (!/Change 01 is approved in week 7/i.test(exampleText) || !/approved by the homeowner in week 7/i.test(at('example-change'))) fail(where, 'the week 7 approval must be recorded in the timeline and the written approval');
    const chg = at('example-change');
    if (!/back boxes/i.test(chg) || !/cabling/i.test(chg)) fail(where, 'the written approval must define the scope as cabling and back boxes');
    if (!/not included/i.test(chg) || !/final socket fittings, connection and testing/i.test(chg) || !/second fix/i.test(chg)) fail(where, 'the written approval must exclude final fittings, connection and testing and place them at second fix');
    if (!/priced and agreed separately/i.test(chg) || !/Milestone 3/.test(chg)) fail(where, 'the written approval must say second fix is agreed separately and charged at Milestone 3');
    if (!/dated photographs of the cabling and back boxes/i.test(chg) || !/agreed locations/i.test(chg)) fail(where, 'the written approval must name its evidence (dated photographs of the cabling and back boxes, agreed locations)');
    if (!/second fix/i.test(at('example-weekly-update')) || !/separately/i.test(at('example-weekly-update'))) fail(where, 'the week 6 update must tell the homeowner second fix is outside the £480 and agreed separately');
    const scopeText = at('example-scope');
    if (!/second fix and testing/i.test(scopeText) || !/Milestone 3/.test(scopeText)) fail(where, 'the scope extract must say where final fittings, connection and testing sit (second fix, Milestone 3)');
    if (!/Extra socket points requested later/i.test(scopeText)) fail(where, 'the scope extract must state that later extra socket points are excluded until agreed in writing');
    const payRoot = doc.querySelector('#example-payment');
    const notHere = (payRoot?.querySelector('.not-included')?.text ?? '').replace(/\s+/g, ' ');
    if (!/second fix/i.test(notHere) || !/Milestone 3/.test(notHere) || !/not charged here/i.test(notHere)) fail(where, 'the stage payment record must list second fix as outside Milestone 2 and not charged there');
    const payItems = payRoot?.querySelectorAll('ul.rows > li') ?? [];
    const chgItem = payItems.find((li) => /Change 01/.test(li.text));
    if (!chgItem) fail(where, 'the stage payment record must list Change 01 as completed work');
    else {
      const t = chgItem.text.replace(/\s+/g, ' ');
      if (!/dated photographs of the cabling and back boxes/i.test(t) || !/illustrative/i.test(t)) fail(where, 'the Change 01 line in the stage payment record needs illustrative, dated evidence of the cabling and back boxes');
      if (/fittings|connect|testing/i.test(t.replace(/final socket fittings, connection and testing/i, ''))) warn(where, 'the Change 01 line in the stage payment record mentions second-fix work');
    }
    if (!/charged once, at Milestone 3/i.test(at('example-payment'))) fail(where, 'the stage payment record must say the second-fix work is charged once, at Milestone 3');
    if (!/Change 01/.test(at('example-change')) || !/approved/i.test(at('example-change'))) fail(where, 'the change record must carry the same reference and show the approval');
    // The stage payment must reconcile: agreed milestone + approved change = amount due, with the change carried forward once.
    const pay = at('example-payment');
    const amounts = [...pay.matchAll(/£\s?([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, '')));
    const agreed = amounts[0], change = amounts[1], due = amounts[2];
    if (!(agreed === 12000 && change === 480 && due === 12480 && agreed + change === due)) fail(where, `stage payment does not reconcile: found ${amounts.join(', ')}; expected 12000 + 480 = 12480`);
    if (amounts.length !== 3) fail(where, `stage payment should show exactly three amounts (agreed, change, due), found ${amounts.length}`);
    if (!/£480/.test(at('example-change')) || !/£480/.test(at('example-weekly-update'))) fail(where, 'the £480 change must read the same in the weekly update and the change record');
    if (!doc.querySelector('#example-payment a[href="/projects/#glazing-stone-detail"]')) fail(where, 'the stage payment record must tie one check to the glazing-to-stone detail');
    if (!doc.querySelector('#examples a[href="/projects/#rear-kitchen-extension"]')) fail(where, 'the worked example must link back to the rear kitchen extension brief');
  }

  // --- enquiry form
  const form = doc.querySelector('form#enquiry-form');
  if (route === '/contact/') {
    if (form) {
      const action = form.getAttribute('action') ?? '';
      if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]{6,}$/.test(action)) fail(where, `form action is not a valid Formspree endpoint: ${action}`);
      if ((form.getAttribute('method') ?? '').toLowerCase() !== 'post') fail(where, 'form method must be POST');
      for (const n of ['_subject', 'name', 'email', 'project_location', 'project_type', 'message']) {
        const el = form.querySelector(`[name="${n}"]`);
        if (!el) fail(where, `form field missing: ${n}`);
        else if (!el.hasAttribute('required')) fail(where, `form field should be required: ${n}`);
        else if (!doc.querySelector(`label[for="${el.getAttribute('id')}"]`)) fail(where, `form field "${n}" has no visible label`);
      }
      const em = form.querySelector('[name="email"]');
      if (em && em.getAttribute('type') !== 'email') fail(where, 'email field must be type=email so Formspree sets the reply address');
      for (const n of ['phone', 'budget_range', 'timing', 'design_stage']) {
        const el = form.querySelector(`[name="${n}"]`);
        if (!el) fail(where, `optional form field missing: ${n}`);
        else if (el.hasAttribute('required')) fail(where, `optional field is marked required: ${n}`);
      }
      if (!form.querySelector('[name="_gotcha"]')) fail(where, 'spam honeypot missing');
      const subj = form.querySelector('select[name="_subject"]');
      if (!subj) fail(where, 'subject selector (name="_subject") missing');
      else {
        const keys = subj.querySelectorAll('option').map((o) => o.getAttribute('data-key'));
        if (!keys.includes('privacy')) fail(where, 'subject selector has no "Privacy request" option');
        if (!keys.includes('project')) fail(where, 'subject selector has no "Project enquiry" option');
        if (form.querySelector('input[type="hidden"][name="_subject"]')) fail(where, 'duplicate hidden _subject field');
      }
      if (form.querySelectorAll('[data-project-only]').length < 3) fail(where, 'project-only fields are not marked data-project-only');
      if (!doc.querySelector('#privacy-note a[href="/privacy/"]')) fail(where, 'privacy notice with policy link must sit by the submit button');
      console.log(`  contact form: READY (${action})`);
    } else if (doc.querySelector('[data-enquiry-state="unavailable"]')) {
      console.log('  contact form: UNAVAILABLE state rendered (no FORMSPREE_ENDPOINT configured). Submissions are off.');
    } else {
      fail(where, 'contact page has neither a valid form nor the unavailable state');
    }
  } else if (form) {
    fail(where, 'enquiry form found outside /contact/');
  }
}

for (const [what, seen] of [['title', titlesSeen], ['meta description', descriptionsSeen]]) {
  for (const [text, where] of seen) if (where.length > 1) fail(where.join(' and '), `share the same ${what}: "${text.slice(0, 70)}"`);
}

/* --------------------------------------------------------------------- report */
console.log(`\nChecked ${htmlFiles.length} HTML files and ${files.length} output files in dist/.`);
for (const w of warnings) console.log(`  warning  ${w}`);
if (failures.length) {
  console.error(`\n${failures.length} check(s) FAILED:`);
  for (const f of failures) console.error(`  x ${f}`);
  process.exit(1);
}
console.log(`All checks passed${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}.`);
