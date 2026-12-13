import type { APIRoute } from 'astro';
import { pages, site } from '../data/site';

/**
 * sitemap.xml, built from the same `pages` list as the breadcrumbs. Absolute URLs with trailing slashes, no 404.
 *
 * No <lastmod>: the build date is not the date a page's content last changed, and a wrong lastmod teaches search engines to
 * ignore the field. Add it only if each date can be taken from something true.
 *
 * It ships now but is NOT advertised in robots.txt, because every page is still noindex. Advertising it, and submitting it
 * in Search Console, is part of switching indexing on (docs/HANDOVER.md, "Switching indexing on").
 */
export const GET: APIRoute = () => {
  const urls = pages.map((p) => `  <url><loc>${new URL(p.path, site.origin).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
