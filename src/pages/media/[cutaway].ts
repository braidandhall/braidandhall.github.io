import type { APIRoute, GetStaticPaths } from 'astro';
import assets from '../../assets/home-detailing-cutaway.json';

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
