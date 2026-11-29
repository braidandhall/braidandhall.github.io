// Captures the walkthrough frame by frame in headless Chrome and encodes it with ffmpeg.
//
//   node render.mjs preview 0 5 10 15     writes PNG stills of those times (seconds) to $OUT
//   node render.mjs video [out.mp4]       renders every frame and encodes the MP4
//
// Needs Google Chrome (set CHROME to override the path) and ffmpeg on the PATH.
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, extname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(here, '..', 'public');
const OUT = process.env.OUT || join(tmpdir(), 'braidandhall-interior-video');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FPS = Number(process.env.FPS || 30);
const CRF = process.env.CRF || '28';
mkdirSync(OUT, { recursive: true });

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file;
  if (url === '/') file = join(here, 'index.html');
  else if (url.startsWith('/fonts/')) file = join(publicDir, url);
  else file = join(here, url);
  if (!file.startsWith(here) && !file.startsWith(publicDir)) { res.writeHead(403).end(); return; }
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404).end('not found'); return; }
  res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    '--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars',
    '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--run-all-compositor-stages-before-draw',
  ],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
page.on('console', (m) => { if (!/GPU stall|deprecated/i.test(m.text())) console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForFunction('window.__ready === true', { timeout: 180000 });
const duration = await page.evaluate('window.__duration');

const [mode, ...rest] = process.argv.slice(2);
try {
  if (mode === 'preview') {
    for (const arg of rest) {
      const [ts, force] = String(arg).split(':'); // "7.4" or "7.4:wire" to force one display mode
      const t = Number(ts);
      const t0 = Date.now();
      await page.evaluate((f) => { window.__force = f || null; }, force);
      await page.evaluate((x) => window.__frame(x), t);
      const file = join(OUT, `still-${String(t).padStart(5, '0').replace('.', '_')}${force ? '-' + force : ''}.png`);
      await page.screenshot({ path: file, type: 'png' });
      console.log(`t=${t}s -> ${file} (${Date.now() - t0} ms)`);
    }
  } else if (mode === 'video') {
    const outFile = rest[0] || join(OUT, 'walkthrough.mp4');
    const total = Math.round(duration * FPS);
    const ff = spawn('ffmpeg', [
      '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      // The screenshots arrive as full-range JPEG. Convert to standard limited-range BT.709 so every player shows the same colours.
      '-vf', `scale=${process.env.VW || 1920}:${process.env.VH || 1080}:flags=lanczos+accurate_rnd:in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p`,
      '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-profile:v', 'high', '-g', '45',
      '-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709:fullrange=off',
      '-an', '-movflags', '+faststart', '-metadata', 'title=Illustrative 3D interior walkthrough',
      outFile,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r) => ff.on('close', r));
    const t0 = Date.now();
    for (let i = 0; i <= total; i++) {
      await page.evaluate((x) => window.__frame(x), i / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 30 === 0) console.log(`frame ${i}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s elapsed`);
    }
    ff.stdin.end();
    await done;
    console.log(`wrote ${outFile}`);
  } else {
    console.log('usage: node render.mjs preview <t...> | video [out.mp4]');
  }
} finally {
  await browser.close();
  server.close();
}
