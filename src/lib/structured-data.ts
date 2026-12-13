import { site, pages, serviceAreas, businessDescription, shareImage, touchIcon } from '../data/site';

const abs = (path: string) => new URL(path, site.origin).href;

/**
 * The one JSON-LD block the layout puts on every page except the 404.
 *
 * Deliberately left out until the facts are real: company number, registered address, telephone, legal name, social
 * profiles, ratings and reviews. The Companies House details go in once the company is registered; see docs/HANDOVER.md.
 * scripts/check-dist.mjs fails the build if any of those keys appears, or if a placeholder leaks into a value.
 */
export function structuredData(path: string | undefined) {
  if (!path) return undefined;

  const page = pages.find((p) => p.path === path);
  if (!page) {
    throw new Error(`"${path}" is not in \`pages\` in src/data/site.ts. Add it there so it reaches the sitemap and breadcrumbs.`);
  }

  const businessId = abs('/#business');
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'HomeAndConstructionBusiness',
      '@id': businessId,
      name: site.name,
      url: abs('/'),
      logo: abs(touchIcon.path),
      image: abs(shareImage.path),
      description: businessDescription,
      areaServed: serviceAreas.map((a) => ({ '@type': a.type, name: a.name })),
    },
    {
      '@type': 'WebSite',
      '@id': abs('/#website'),
      url: abs('/'),
      name: site.name,
      inLanguage: 'en-GB',
      publisher: { '@id': businessId },
    },
  ];

  if (path !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [pages[0], page].map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.name,
        item: abs(p.path),
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON for a <script type="application/ld+json"> element. "<" is escaped so no value can close the script early. */
export const toScript = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
