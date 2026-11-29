# Illustrative interior walkthrough: source

This folder makes `public/video/illustrative-interior-walkthrough.mp4`, the video on the Projects page. It is **not part
of the site build**: it has its own `package.json`, and the site's CI never installs or runs it. Only the finished MP4 is
published.

Everything is original. The 3D scene is written in code (`world.js`), every texture is drawn procedurally (`textures.js`),
and nothing is based on a real building, a stock model or a photograph. The "editing window" around the model
(`index.html`) is a generic illustration and imitates no particular software product.

## What it is

A 30 second walkthrough of an invented kitchen and living extension joined to a stone house, shown inside a mock 3D
editor. It runs wireframe, then white model, then fully lit, to match the page's "drawings, 3D models and video" message.
It is built with [three.js](https://threejs.org) and rendered frame by frame in headless Chrome, then encoded with ffmpeg.

| File | What it does |
| :-- | :-- |
| `world.js` | The model: rooms, joinery, furniture, lighting fixtures, garden. Units are metres. |
| `textures.js` | Procedural textures (chevron oak, travertine, marble, stone, rug, artwork, sky, flame). Seeded, so renders repeat exactly. |
| `main.js` | Camera path and timeline, lighting, the three display modes and the wipe between them, the editor UI. `window.__frame(t)` draws second `t`. |
| `index.html` | The editor window (HTML and CSS). Uses the site's self-hosted Inter font. |
| `render.mjs` | Captures frames in Chrome and pipes them to ffmpeg. |

## Re-rendering

Needs Node 22 or newer, Google Chrome and ffmpeg. On a Mac with an Apple GPU the whole video takes about two minutes.

```bash
cd video-source
npm ci
OUT=/tmp/walkthrough node render.mjs preview 0 7.4 16 30    # PNG stills at those seconds, to check changes quickly
OUT=/tmp/walkthrough node render.mjs preview 7.4:wire       # force one display mode (wire, clay, rendered)
node render.mjs video ../public/video/illustrative-interior-walkthrough.mp4
```

Set `CHROME` if Chrome is not at `/Applications/Google Chrome.app`. `CRF` (default 28) trades size for quality; `VW` and
`VH` change the output size (default 1920 x 1080).

After changing the video, run `npm run verify` in the site root: `check-dist` validates the file and how the page embeds
it. If the length changes, update the "30 seconds" wording in `src/pages/projects.astro`.

## Things to know

- The camera path, timing of the two wipes and the sun's slow drift are all in `main.js` (`KEYS`, `WIPE1`, `WIPE2`).
- The text in the video ("Illustrative model. Not a completed Braid & Hall project.") is part of the image. Keep it.
- Keep the video silent. The page offers a text description instead of captions, which is only correct for a video with no
  sound.
