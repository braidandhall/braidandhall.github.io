import type { APIRoute, GetStaticPaths } from 'astro';
import still from '../../assets/home-detailing-cutaway.json';

const videoParts = import.meta.glob<string>('../../assets/cutaway-video/*.base64', {
  eager: true,
  import: 'default',
  query: '?raw',
});

// Numbered source parts make up one MP4. The browser receives only the assembled file.
const video = Object.keys(videoParts).sort().map(path => videoParts[path]);
const assets = { ...still, 'home-detailing-cutaway-1280.mp4': video };

export const getStaticPaths = (() =>
  Object.entries(assets).map(([cutaway, chunks]) => ({
    params: { cutaway },
    props: {
      chunks,
      contentType: cutaway.endsWith('.mp4') ? 'video/mp4' : 'image/webp',
    },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response(Buffer.from(props.chunks.join(''), 'base64'), {
    headers: { 'Content-Type': props.contentType },
  });
