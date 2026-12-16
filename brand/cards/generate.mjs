#!/usr/bin/env node
// Generates the Braid & Hall business cards: one two-sided card per person, in the formats printers commonly ask for
// (CMYK and RGB PDFs with bleed, crop-marked, one side per file, cream left unprinted, bleed JPGs), plus SVG masters,
// PNG proofs, a preview image and a PRINTING.txt saying which file to send. See README.md.
//   Usage (from brand/cards/):   node generate.mjs                  every person who has a number in contacts.local.json
//                                node generate.mjs lex peter        only those first names
//                                node generate.mjs --samples        the same designs with dummy numbers, into samples/
//
// Names and titles are read from src/data/leadership.ts, so a card can never disagree with the website's Leadership Team.
// The email is the first name at braidandhall.uk. The phone number comes from contacts.local.json, which is git-ignored:
// the repository is public and no phone number is approved for publication on the site. Output goes to out/, also ignored.
// `--samples` reads contacts.example.json instead (and refuses anything but a dummy number), and writes to samples/, which
// is committed, so the designs live in the repository without any real number in it.
// The logo, colours and fonts are the approved ones in ../social/lib (text is outlined, so no font is needed to print).
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import sharp from 'sharp';
import { loadFonts, outline, place } from '../social/lib/type.mjs';
import { C, PALETTES, DOMAIN, DESCRIPTOR, mark, markAspect, stacked, capHeight } from '../social/lib/art.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ARGS = process.argv.slice(2).map((a) => a.toLowerCase());
const SAMPLES = ARGS.includes('--samples');
const WANTED = ARGS.filter((a) => !a.startsWith('--'));
for (const a of ARGS) if (a.startsWith('--') && a !== '--samples') throw new Error(`Unknown option ${a}`);
const OUT = join(HERE, SAMPLES ? 'samples' : 'out');
const CONTACTS = join(HERE, SAMPLES ? 'contacts.example.json' : 'contacts.local.json');
/** The only phone numbers allowed in a committed sample. contacts.example.json must hold nothing else. */
const DUMMY_PHONE = /^\+44 7000 0000\d\d$/;

// ---------------------------------------------------------------------------------------------------------------------
// Sheet geometry. Everything is in points (1 svg unit = 1 pt = 1/72 in), measured from the top-left of the bleed edge.
// ---------------------------------------------------------------------------------------------------------------------
const MM = 72 / 25.4;
const mm = (n) => n * MM;
const TRIM = { w: mm(85), h: mm(55) }; // standard UK business card
const BLEED = mm(3);
const PAGE = { w: TRIM.w + 2 * BLEED, h: TRIM.h + 2 * BLEED };
const MARGIN = mm(8); // where the text starts, from the trim edge
const SAFE = mm(5); // nothing may come closer to the trim than this
// The stacked lockup on the back is scaled to fit inside this box. 48 mm wide is the largest that keeps the brand's clear
// space (one cap height of BRAID) above and below on a 55 mm card; it puts the descriptor's capitals at about 1.43 mm.
const LOCKUP_BOX = { w: mm(48), h: mm(39) };
const LOCKUP_MIN_W = mm(45); // brand/logo/README.md: never print the stacked lockup narrower
const DESCRIPTOR_MIN_CAP = mm(1.3); // smallest descriptor cap height that reads on a printed card (about 5.5 pt type)
const MARK_W = mm(15); // the compact mark on the front, rules included
const MARK_MIN_W = mm(12); // brand/logo/README.md minimum for the compact mark with its rules
const DPI = 600; // PNG proofs

const f3 = (n) => String(Math.round(n * 1000) / 1000);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rect = (x, y, w, h, fill) => `<rect x="${f3(x)}" y="${f3(y)}" width="${f3(w)}" height="${f3(h)}" fill="${fill}"/>`;
const shift = (svg, dx, dy) => `<g transform="translate(${f3(dx)} ${f3(dy)})">${svg}</g>`;
const moved = (b, dx, dy) => ({ x0: b.x0 + dx, x1: b.x1 + dx, y0: b.y0 + dy, y1: b.y1 + dy });

// ---------------------------------------------------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------------------------------------------------
async function loadPeople(wanted) {
  // Node strips the TypeScript types from the data file, so the site's own list is the single source.
  const { leadership } = await import(pathToFileURL(resolve(HERE, '../../src/data/leadership.ts')).href);
  if (!existsSync(CONTACTS)) {
    throw new Error(`Missing ${relative(process.cwd(), CONTACTS)}. Copy contacts.example.json to contacts.local.json and put the real numbers in it.`);
  }
  const phones = JSON.parse(readFileSync(CONTACTS, 'utf8'));
  const people = [];
  for (const p of leadership) {
    const first = p.name.split(' ')[0].toLowerCase();
    if (wanted.length && !wanted.includes(first)) continue;
    if (!phones[first]) {
      console.log(`skipped ${p.name}: no number in ${relative(HERE, CONTACTS)}`);
      continue;
    }
    if (!/^[a-z]+$/.test(first)) throw new Error(`Cannot make an email from "${p.name}"`);
    if (SAMPLES && !DUMMY_PHONE.test(phones[first])) {
      throw new Error(`contacts.example.json has a number for ${first} that is not a dummy (+44 7000 0000nn). Samples are committed, so it must not be a real one.`);
    }
    people.push({
      name: p.name,
      title: p.title,
      phone: phones[first],
      email: `${first}@${DOMAIN}`,
      web: DOMAIN,
      slug: p.name.toLowerCase().replace(/[^a-z]+/g, '-'),
    });
  }
  for (const w of wanted) if (!people.some((p) => p.email.startsWith(`${w}@`))) throw new Error(`No card made for "${w}"`);
  return people;
}

// ---------------------------------------------------------------------------------------------------------------------
// Artwork
// ---------------------------------------------------------------------------------------------------------------------
const text = (font, str, { x, y, size, fill, tracking = 0 }) => {
  const p = place(outline([{ font, text: str }], { size, tracking }), x, y, 'start');
  return { svg: `<path d="${p.d}" fill="${fill}"/>`, bbox: p.bbox };
};

/** Front: pearl. Name and title above a bronze ground line, contact details below, the compact mark bottom right. */
function front(fonts, person) {
  const left = BLEED + MARGIN;
  const right = BLEED + TRIM.w - MARGIN;
  const bottom = BLEED + TRIM.h - MARGIN; // baseline of the last contact line
  const parts = [rect(0, 0, PAGE.w, PAGE.h, C.pearl)];
  const ink = []; // boxes that must stay inside the safe zone

  const nameSize = 15;
  const nameBase = BLEED + mm(9) + capHeight(fonts, nameSize);
  const name = text(fonts.serif, person.name, { x: left, y: nameBase, size: nameSize, fill: C.ink });

  // Title: the site's own words, set the way the site sets an eyebrow (tracked capitals in the bronze text colour).
  const titleSize = 5.6;
  const title = text(fonts.sans, person.title.toUpperCase(), {
    x: left,
    y: nameBase + 11.5,
    size: titleSize,
    fill: C.bronzeText,
    tracking: 0.14 * titleSize,
  });

  // The ground line, edge to edge, as on the social templates.
  const ground = rect(0, BLEED + mm(26.5), PAGE.w, 0.5, C.bronze);

  const size = 7;
  const lead = 11.5;
  const lines = [person.phone, person.email, person.web].map((t, i) =>
    text(fonts.sansBook, t, { x: left, y: bottom - (2 - i) * lead, size, fill: C.ink, tracking: 0.02 * size }),
  );

  // Compact mark (the ampersand between two short rules): the ampersand sits on the last contact baseline, the right
  // rule ends on the right margin.
  const m = mark(fonts, PALETTES['ink-on-pearl'], 0, 0, MARK_W / markAspect(fonts));
  const dx = right - m.bbox.x1;
  const dy = bottom - m.bbox.y1;
  const mBox = moved(m.bbox, dx, dy);

  parts.push(ground, name.svg, title.svg, ...lines.map((l) => l.svg), shift(m.svg, dx, dy));
  ink.push(['name', name.bbox], ['title', title.bbox], ...lines.map((l, i) => [`line ${i + 1}`, l.bbox]), ['compact mark', mBox]);
  const widest = Math.max(...lines.map((l) => l.bbox.x1));
  const problems = [];
  const markW = mBox.x1 - mBox.x0;
  if (markW < MARK_MIN_W - 0.01) problems.push(`compact mark is ${(markW / MM).toFixed(1)} mm wide, under the 12 mm minimum`);
  return {
    body: parts.join('\n'),
    ink,
    clearance: mBox.x0 - widest,
    strings: [person.name, person.title.toUpperCase(), person.phone, person.email, person.web, '&'],
    problems,
    notes: `compact mark ${(markW / MM).toFixed(1)} x ${((mBox.y1 - mBox.y0) / MM).toFixed(1)} mm`,
  };
}

/**
 * Cap height of the descriptor, measured from the drawn outlines: the last path in the stacked lockup is the descriptor
 * (Inter capitals). The flat tops and bottoms of its letters are straight-line points, so the highest and lowest of those
 * are the cap line and the baseline. Also returns the path's width, to confirm it really is the descriptor.
 */
function descriptorMetrics(svg) {
  const d = [...svg.matchAll(/<path d="([^"]+)"/g)].at(-1)[1];
  const xs = [];
  const ys = [];
  for (const [, cmd, nums] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    if (cmd !== 'M' && cmd !== 'L') continue;
    const v = nums.trim().split(/\s+/).map(Number);
    xs.push(v[0]);
    ys.push(v[1]);
  }
  return { cap: Math.max(...ys) - Math.min(...ys), width: Math.max(...xs) - Math.min(...xs) };
}

/** Back: ink, the stacked lockup centred. Sized to fit a box, so a taller or wider lockup still keeps its clear space. */
function back(fonts) {
  const pal = PALETTES['pearl-on-ink'];
  const probe = stacked(fonts, pal, 0, 0, 100);
  const byWidth = (100 * LOCKUP_BOX.w) / (probe.bbox.x1 - probe.bbox.x0);
  const byHeight = (100 * LOCKUP_BOX.h) / (probe.bbox.y1 - probe.bbox.y0);
  const F = Math.min(byWidth, byHeight);
  const s = stacked(fonts, pal, 0, 0, F);
  const dx = PAGE.w / 2 - (s.bbox.x0 + s.bbox.x1) / 2;
  const dy = PAGE.h / 2 - (s.bbox.y0 + s.bbox.y1) / 2;
  const box = moved(s.bbox, dx, dy);
  const width = box.x1 - box.x0;
  const clear = capHeight(fonts, F); // the brand's clear space: one cap height of BRAID
  const margin = Math.min(box.x0 - BLEED, BLEED + TRIM.w - box.x1, box.y0 - BLEED, BLEED + TRIM.h - box.y1);
  const desc = descriptorMetrics(s.svg);
  const problems = [];
  if (Math.abs(desc.width - width) > 0.02 * width) problems.push('could not find the descriptor in the lockup to measure it');
  if (width < LOCKUP_MIN_W - 0.01) problems.push(`lockup is ${(width / MM).toFixed(1)} mm wide, under the 45 mm minimum`);
  if (margin < clear - 0.01) problems.push(`lockup is ${(margin / MM).toFixed(1)} mm from the trim, less than its clear space (${(clear / MM).toFixed(1)} mm)`);
  if (desc.cap < DESCRIPTOR_MIN_CAP) problems.push(`descriptor cap height is ${(desc.cap / MM).toFixed(2)} mm, under 1.3 mm`);
  return {
    body: [rect(0, 0, PAGE.w, PAGE.h, C.ink), shift(s.svg, dx, dy)].join('\n'),
    ink: [['lockup', box]],
    clearance: Infinity,
    strings: ['BRAID', '&', 'HALL', DESCRIPTOR],
    problems,
    notes:
      `lockup ${(width / MM).toFixed(1)} x ${((box.y1 - box.y0) / MM).toFixed(1)} mm, BRAID caps ${(clear / MM).toFixed(2)} mm, ` +
      `descriptor caps ${(desc.cap / MM).toFixed(2)} mm (${(desc.cap / 0.727).toFixed(1)} pt type), nearest trim ${(margin / MM).toFixed(1)} mm`,
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Output formats
// ---------------------------------------------------------------------------------------------------------------------
const guides = `<g id="guides" display="none" fill="none" stroke-width="0.5" stroke-dasharray="3 2">
<rect x="${f3(BLEED)}" y="${f3(BLEED)}" width="${f3(TRIM.w)}" height="${f3(TRIM.h)}" stroke="#d6007f"/>
<rect x="${f3(BLEED + SAFE)}" y="${f3(BLEED + SAFE)}" width="${f3(TRIM.w - 2 * SAFE)}" height="${f3(TRIM.h - 2 * SAFE)}" stroke="#00a0c8"/>
</g>`;

function svgDoc({ side, person, body, trimOnly = false }) {
  const [vx, vy, w, h] = trimOnly ? [BLEED, BLEED, TRIM.w, TRIM.h] : [0, 0, PAGE.w, PAGE.h];
  const title = `Braid & Hall business card, ${side}, ${person.name}`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<!-- Braid & Hall business card. PROPOSAL, awaiting Lex's approval. Generated by brand/cards/generate.mjs: do not edit by hand. Text is outlined. 1 unit = 1 pt. ${trimOnly ? 'Cut to the trim.' : 'Includes 3 mm bleed on every side; the hidden "guides" layer marks the trim (magenta) and the 5 mm safe zone (cyan).'} -->\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f3(vx)} ${f3(vy)} ${f3(w)} ${f3(h)}" width="${f3(w)}" height="${f3(h)}" role="img" aria-label="${esc(title)}">\n` +
    `<title>${esc(title)}</title>\n${body}\n${trimOnly ? '' : guides + '\n'}</svg>\n`
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// A small vector PDF writer. The artwork is only filled paths, rects and translate groups, so no library is needed.
// ---------------------------------------------------------------------------------------------------------------------

/**
 * CMYK builds for the brand colours, in percent. Converted from the sRGB values with Apple's Generic CMYK Profile
 * (libvips, relative colorimetric) and rounded. The pearl carries no black, so the cream does not print grey; the navy
 * totals 251% ink, inside the 300% limit for uncoated card. A printed proof is the final word on how they look.
 */
const CMYK = {
  [C.pearl]: [4, 4, 6, 0],
  [C.ink]: [86, 68, 48, 49],
  [C.bronze]: [31, 44, 72, 11],
  [C.bronzeText]: [36, 51, 85, 34],
};
for (const [hex, v] of Object.entries(CMYK)) if (v.reduce((a, b) => a + b, 0) > 300) throw new Error(`${hex} is over 300% ink`);

// Crop marks: 5 mm long, 0.25 pt, starting where the bleed ends, in registration colour (prints on every plate).
const MARK_OFFSET = BLEED;
const MARK_LEN = mm(5);
const MARK_WEIGHT = 0.25;
const MARK_PAD = MARK_OFFSET + MARK_LEN + mm(2); // trim edge to page edge on a crop-marked page
const REGISTRATION = '/Reg [/Separation /All /DeviceCMYK << /FunctionType 2 /Domain [0 1] /C0 [0 0 0 0] /C1 [1 1 1 1] /N 1 >>]';

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f3(v / 255));
}

/** Fill-colour operator. `paper` leaves the pearl unprinted: 0/0/0/0 is opaque, so it knocks out to the bare card. */
function fill(hex, { colour, paper }) {
  const h = hex.toLowerCase();
  if (colour === 'rgb') return `${hexRgb(h).join(' ')} rg`;
  const v = paper && h === C.pearl ? [0, 0, 0, 0] : CMYK[h];
  if (!v) throw new Error(`No CMYK build for ${h}: add one to CMYK in generate.mjs`);
  return `${v.map((n) => f3(n / 100)).join(' ')} k`;
}

function cropMarks(pad) {
  const [x0, x1, y0, y1] = [pad, pad + TRIM.w, pad, pad + TRIM.h];
  const [w, L, o] = [MARK_WEIGHT, MARK_LEN, MARK_OFFSET];
  const r = [];
  for (const x of [x0, x1]) r.push([x - w / 2, y0 - o - L, w, L], [x - w / 2, y1 + o, w, L]);
  for (const y of [y0, y1]) r.push([x0 - o - L, y - w / 2, L, w], [x1 + o, y - w / 2, L, w]);
  return ['/Reg cs 1 scn', ...r.map((v) => `${v.map(f3).join(' ')} re f`)].join('\n');
}

function pdfOps(body, H, fmt) {
  const ops = [];
  const tr = [[0, 0]];
  const tok = /<g transform="translate\(([-\d.]+) ([-\d.]+)\)">|<\/g>|<path d="([^"]+)" fill="(#[0-9a-fA-F]{6})"\/>|<rect x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)" fill="(#[0-9a-fA-F]{6})"\/>/g;
  let m;
  while ((m = tok.exec(body))) {
    const [ox, oy] = tr[tr.length - 1];
    if (m[0].startsWith('<g')) tr.push([ox + +m[1], oy + +m[2]]);
    else if (m[0] === '</g>') tr.pop();
    else if (m[3] !== undefined) {
      ops.push(fill(m[4], fmt));
      let cur = [0, 0];
      const P = (x, y) => [x + ox, H - (y + oy)];
      for (const [, cmd, nums] of m[3].matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
        const v = nums.trim() ? nums.trim().split(/\s+/).map(Number) : [];
        if (cmd === 'M') { const p = P(v[0], v[1]); ops.push(`${f3(p[0])} ${f3(p[1])} m`); cur = p; }
        else if (cmd === 'L') { const p = P(v[0], v[1]); ops.push(`${f3(p[0])} ${f3(p[1])} l`); cur = p; }
        else if (cmd === 'Q') {
          const c = P(v[0], v[1]);
          const e = P(v[2], v[3]);
          const c1 = [cur[0] + (2 / 3) * (c[0] - cur[0]), cur[1] + (2 / 3) * (c[1] - cur[1])];
          const c2 = [e[0] + (2 / 3) * (c[0] - e[0]), e[1] + (2 / 3) * (c[1] - e[1])];
          ops.push(`${[...c1, ...c2, ...e].map(f3).join(' ')} c`);
          cur = e;
        } else if (cmd === 'C') {
          const p = [P(v[0], v[1]), P(v[2], v[3]), P(v[4], v[5])];
          ops.push(`${p.flat().map(f3).join(' ')} c`);
          cur = p[2];
        } else if (cmd === 'Z') ops.push('h');
      }
      ops.push('f'); // nonzero winding, as SVG does by default
    } else {
      ops.push(fill(m[9], fmt));
      ops.push(`${f3(+m[5] + ox)} ${f3(H - (+m[6] + oy) - +m[8])} ${f3(+m[7])} ${f3(+m[8])} re f`);
    }
  }
  if (tr.length !== 1) throw new Error('Unbalanced <g> in card body');
  return ops.join('\n');
}

/**
 * PDF, one page per body. TrimBox is the finished card and BleedBox the card plus 3 mm, so a printer can cut it.
 *   colour  'rgb' (the printer converts) or 'cmyk' (the builds above)
 *   paper   CMYK only: leave the pearl unprinted, for cream or natural card
 *   marks   add crop marks outside the bleed (the page grows to make room)
 */
function makePdf({ title, subject, bodies, colour = 'rgb', paper = false, marks = false }) {
  if (paper && colour !== 'cmyk') throw new Error('Unprinted pearl needs a CMYK PDF');
  const pad = marks ? MARK_PAD : BLEED;
  const [W, H] = [TRIM.w + 2 * pad, TRIM.h + 2 * pad];
  const clean = (s) => s.replace(/[()\\]/g, '');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${bodies.map((_, i) => `${4 + 2 * i} 0 R`).join(' ')}] /Count ${bodies.length} >>`,
    `<< /Title (${clean(title)}) /Subject (${clean(subject)}) /Producer (brand/cards/generate.mjs) >>`,
  ];
  const media = `[0 0 ${f3(W)} ${f3(H)}]`;
  const bleed = `[${f3(pad - BLEED)} ${f3(pad - BLEED)} ${f3(pad + TRIM.w + BLEED)} ${f3(pad + TRIM.h + BLEED)}]`;
  const trim = `[${f3(pad)} ${f3(pad)} ${f3(pad + TRIM.w)} ${f3(pad + TRIM.h)}]`;
  const resources = marks ? `<< /ColorSpace << ${REGISTRATION} >> >>` : '<< >>';
  bodies.forEach((body, i) => {
    let ops = pdfOps(shift(body, pad - BLEED, pad - BLEED), H, { colour, paper });
    if (marks) ops += '\n' + cropMarks(pad);
    if (colour === 'cmyk' && /\brg\b/.test(ops)) throw new Error(`${title}: RGB colour in a CMYK PDF`);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox ${media} /BleedBox ${bleed} /TrimBox ${trim} /Contents ${5 + 2 * i} 0 R /Resources ${resources} >>`);
    objs.push({ stream: deflateSync(Buffer.from(ops)) });
  });
  const parts = [Buffer.from('%PDF-1.4\n')];
  const offsets = [];
  let len = parts[0].length;
  const add = (b) => { parts.push(b); len += b.length; };
  objs.forEach((o, i) => {
    offsets.push(len);
    if (typeof o === 'string') add(Buffer.from(`${i + 1} 0 obj\n${o}\nendobj\n`));
    else {
      add(Buffer.from(`${i + 1} 0 obj\n<< /Length ${o.stream.length} /Filter /FlateDecode >>\nstream\n`));
      add(o.stream);
      add(Buffer.from('\nendstream\nendobj\n'));
    }
  });
  let x = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) x += `${String(o).padStart(10, '0')} 00000 n \n`;
  x += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${len}\n%%EOF\n`;
  add(Buffer.from(x));
  return Buffer.concat(parts);
}

/** Both sides on a neutral surface with a soft shadow, at true proportions. For approving the design, not for print. */
function previewSvg(frontBody, backBody) {
  const gap = mm(16);
  const W = 2 * TRIM.w + 3 * gap;
  const H = TRIM.h + 2 * gap;
  const card = (id, x, body) =>
    `<clipPath id="${id}"><rect width="${f3(TRIM.w)}" height="${f3(TRIM.h)}"/></clipPath>` +
    `<rect x="${f3(x)}" y="${f3(gap + 3)}" width="${f3(TRIM.w)}" height="${f3(TRIM.h)}" fill="#1b1712" opacity=".34" filter="url(#soft)"/>` +
    `<g transform="translate(${f3(x)} ${f3(gap)})"><g clip-path="url(#${id})"><g transform="translate(${f3(-BLEED)} ${f3(-BLEED)})">${body}</g></g></g>`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f3(W)} ${f3(H)}" width="${f3(W)}" height="${f3(H)}">\n` +
    `<defs><filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="5"/></filter></defs>\n` +
    `<rect width="${f3(W)}" height="${f3(H)}" fill="#cfc7b8"/>\n` +
    card('a', gap, frontBody) + '\n' + card('b', 2 * gap + TRIM.w, backBody) +
    `\n</svg>\n`
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------------------------------------------------
const people = await loadPeople(WANTED);
if (!people.length) throw new Error('No cards to make.');
const fonts = await loadFonts(resolve(HERE, '../../public/fonts'));
const problems = [];
const made = [];

const put = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  made.push(relative(HERE, file));
};
/** Rasterise at DPI, stamped with that resolution so an upload form reads the right physical size. */
const raster = async (svg, file, w, h) => {
  let img = sharp(Buffer.from(svg), { density: DPI }).withMetadata({ density: DPI });
  img = file.endsWith('.jpg') ? img.flatten({ background: '#ffffff' }).jpeg({ quality: 95, chromaSubsampling: '4:4:4' }) : img.png({ compressionLevel: 9 });
  const buf = await img.toBuffer();
  const meta = await sharp(buf).metadata();
  if (meta.width !== w || meta.height !== h) problems.push(`${file}: expected ${w} x ${h} px, got ${meta.width} x ${meta.height}`);
  if (Math.round(meta.density) !== DPI) problems.push(`${file}: stamped ${meta.density} dpi, expected ${DPI}`);
  put(file, buf);
};

/** The note that sits beside each person's files, for whoever takes them to a printer. */
const printingNote = (p) => {
  const f = (s) => `${p.slug}-${s}`;
  const rows = [
    ['Most printers, online or local, unless they ask for something else', f('print-cmyk.pdf')],
    ['The printer asks for crop marks', f('print-cmyk-crop-marks.pdf')],
    ['The upload form wants the front and back as separate files', `${f('front-cmyk.pdf')} and ${f('back-cmyk.pdf')}`],
    ['Printing on cream or natural card (the cream is left unprinted)', f('print-cmyk-natural-stock.pdf')],
    ['The printer asks for RGB, or prefers to convert colour itself', f('print-rgb.pdf')],
    ['The upload form only takes images', `${f('front-bleed.jpg')} and ${f('back-bleed.jpg')} (600 dpi)`],
  ];
  return [
    `Braid & Hall business card: ${p.name}`,
    '',
    'Card: 85 x 55 mm, the standard UK size. Print files include 3 mm bleed on every side (91 x 61 mm).',
    'Every PDF is vector with the text outlined, so no fonts are needed. Page 1 is the front, page 2 the back.',
    '',
    'WHICH FILE TO SEND',
    ...rows.map(([when, file]) => `- ${when}:\n    ${file}`),
    '',
    "MOO: its standard card is 84 x 55 mm, 1 mm narrower than these. Check the fit in MOO's upload preview.",
    'Nothing important sits within 5 mm of the edge.',
    '',
    'Not for the printer: the preview and proof PNGs (for looking at) and the SVGs (design masters).',
    '',
    'COLOURS (CMYK %, used in the CMYK files)',
    `- Navy ${CMYK[C.ink].join('/')}   - Cream ${CMYK[C.pearl].join('/')}   - Bronze ${CMYK[C.bronze].join('/')}   - Bronze text ${CMYK[C.bronzeText].join('/')}`,
    '',
    'Ask for a printed proof before the full run: the back is a solid navy flood with small light lettering.',
    '',
  ].join('\n');
};

for (const person of people) {
  const dir = join(OUT, person.slug);
  rmSync(dir, { recursive: true, force: true });
  const sides = { front: front(fonts, person), back: back(fonts) };

  // Checks: everything inside the safe zone, details clear of the mark, the logo's own minimums, the right wording, and
  // (below) no live text anywhere.
  for (const [side, art] of Object.entries(sides)) {
    for (const [what, b] of art.ink) {
      const ok = b.x0 >= BLEED + SAFE - 0.01 && b.x1 <= BLEED + TRIM.w - SAFE + 0.01 && b.y0 >= BLEED + SAFE - 0.01 && b.y1 <= BLEED + TRIM.h - SAFE + 0.01;
      if (!ok) problems.push(`${person.name} ${side}: ${what} is inside the 5 mm safe zone's edge`);
    }
    if (art.clearance < mm(6)) problems.push(`${person.name} ${side}: text comes within 6 mm of the compact mark (${(art.clearance / MM).toFixed(1)} mm)`);
    for (const p of art.problems) problems.push(`${person.name} ${side}: ${p}`);
    // Every word on the card comes from these strings, so this is the whole of its wording.
    for (const s of art.strings) if (/extension/i.test(s)) problems.push(`${person.name} ${side}: "${s}" says "extension"`);
    console.log(`${person.name} ${side}: ${art.notes}`);
  }

  const px = (pt) => Math.round((pt / 72) * DPI);
  for (const [side, art] of Object.entries(sides)) {
    const svg = svgDoc({ side, person, body: art.body });
    if (/<text|<tspan|font-family/.test(svg)) problems.push(`${person.name} ${side}: SVG has live text`);
    put(join(dir, `${person.slug}-${side}.svg`), svg);
    await raster(svgDoc({ side, person, body: art.body, trimOnly: true }), join(dir, `${person.slug}-${side}.png`), px(TRIM.w), px(TRIM.h));
    await raster(svg, join(dir, `${person.slug}-${side}-bleed.jpg`), px(PAGE.w), px(PAGE.h));
  }

  // The print PDFs: one per common printer requirement. printingNote() says which is which.
  const title = `Braid & Hall business card, ${person.name}`;
  const both = [sides.front.body, sides.back.body];
  const pdf = (name, subject, bodies, fmt) => put(join(dir, `${person.slug}-${name}.pdf`), makePdf({ title, subject, bodies, ...fmt }));
  pdf('print-cmyk', 'Front and back. CMYK, 3 mm bleed. Trim 85 x 55 mm.', both, { colour: 'cmyk' });
  pdf('print-cmyk-crop-marks', 'Front and back. CMYK, 3 mm bleed, crop marks. Trim 85 x 55 mm.', both, { colour: 'cmyk', marks: true });
  pdf('front-cmyk', 'Front only. CMYK, 3 mm bleed. Trim 85 x 55 mm.', [sides.front.body], { colour: 'cmyk' });
  pdf('back-cmyk', 'Back only. CMYK, 3 mm bleed. Trim 85 x 55 mm.', [sides.back.body], { colour: 'cmyk' });
  pdf('print-cmyk-natural-stock', 'Front and back for cream or natural card: the cream is not printed. CMYK, 3 mm bleed. Trim 85 x 55 mm.', both, { colour: 'cmyk', paper: true });
  pdf('print-rgb', 'Front and back. RGB, for the printer to convert. 3 mm bleed. Trim 85 x 55 mm.', both, { colour: 'rgb' });
  put(join(dir, 'PRINTING.txt'), printingNote(person));
  const pv = previewSvg(sides.front.body, sides.back.body);
  const pvW = Math.round(((2 * TRIM.w + 3 * mm(16)) / 72) * 300);
  const pvH = Math.round(((TRIM.h + 2 * mm(16)) / 72) * 300);
  const pvBuf = await sharp(Buffer.from(pv), { density: 300 }).png({ compressionLevel: 9 }).toBuffer();
  const pvMeta = await sharp(pvBuf).metadata();
  if (Math.abs(pvMeta.width - pvW) > 1 || Math.abs(pvMeta.height - pvH) > 1) problems.push(`${person.name} preview: ${pvMeta.width} x ${pvMeta.height}, expected ${pvW} x ${pvH}`);
  put(join(dir, `${person.slug}-preview.png`), pvBuf);
}

for (const f of made) console.log(f);
if (problems.length) {
  console.error('\nProblems:\n' + problems.map((p) => '  ' + p).join('\n'));
  process.exit(1);
}
console.log(`\n${people.length} card${people.length === 1 ? '' : 's'} made, all checks passed.`);
