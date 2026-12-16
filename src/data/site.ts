/** Site-wide constants. Edit here; layouts and pages read from this file. */
export const site = {
  name: 'Braid & Hall',
  origin: 'https://braidandhall.uk',
  brandLine: 'Home Renovations & Bespoke Detailing',
  coverage: 'Scotland',
  primaryCta: { label: 'Discuss your project', href: '/contact/' },
  /** Existing clients' login. Lives on its own subdomain, outside this static site. */
  portalLink: { label: 'Client portal login', href: 'https://portal.braidandhall.uk/' },
  /** Privacy notice "Last updated" date. Set it to the day the notice goes live. */
  lastUpdated: '16 December 2026',
} as const;

/**
 * The five areas Lex named on 2026-12-13. They appear in exactly two places: the structured data (`areaServed`, built in
 * src/lib/structured-data.ts) and one short visible line on About and Contact (`coverageLine`). Nothing else may name
 * them: no hidden text, no keyword blocks, no meta keywords. `scripts/check-dist.mjs` enforces all of this against its own
 * copy of the list, so changing the areas means changing both, deliberately.
 */
export const serviceAreas = [
  { name: 'Edinburgh', type: 'City' },
  { name: 'East Lothian', type: 'AdministrativeArea' },
  { name: 'West Lothian', type: 'AdministrativeArea' },
  { name: 'Glasgow', type: 'City' },
  { name: 'Dundee', type: 'City' },
] as const;

const areaNames = serviceAreas.map((a) => a.name);
export const coverageLine = `We work across ${areaNames.slice(0, -1).join(', ')} and ${areaNames.at(-1)}.`;

/** Used for the structured data's business description. Keep it plain and factual. */
export const businessDescription =
  'Residential construction firm managing kitchen extensions, ground-floor structural remodelling and home renovations in Scotland, with optional Bespoke Home Detailing.';

/**
 * The link-preview image and the touch icon from brand-assets/social/, made from the "Stacked capitals" logo Lex chose on
 * 2026-12-16 and published on 2026-12-16. Both are copied into public/ by `node social/publish-to-site.mjs /path/to/this/checkout`; they are the
 * only PNG files the build allows (see check-dist). The alt text describes the link-preview image as it is: if the image
 * is regenerated, look at it again and keep the alt text true to it.
 */
export const shareImage = {
  path: '/og-default-1200x630.png',
  width: 1200,
  height: 630,
  alt: 'Braid & Hall, Home Renovations & Bespoke Detailing. Home Extensions & Renovations. Carefully Managed. An original, illustrative line drawing of a house with a glazed, flat-roofed extension and a tree. braidandhall.uk.',
} as const;
export const touchIcon = { path: '/apple-touch-icon.png', size: 180 } as const;

/** Office address. Shown in the footer. */
export const office = {
  oneLine: '48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland',
  lines: ['48 West George Street', '2nd Floor', 'Glasgow', 'G2 1BP', 'Scotland'],
} as const;

/**
 * Company registration number. Set this string once it is known; until then a visible
 * placeholder is shown in the footer, and the build warns. The privacy notice has its own
 * company number, registered address and ICO registration number (currently the placeholder
 * "[To be added]") in src/pages/privacy.astro, which are filled in by hand.
 */
export const companyNumber: string | null = null;
export const companyNumberText = companyNumber ?? '[to be added]';

/**
 * Flip to `true` only once permissioned case studies are published on /projects/.
 * Until then the page and navigation are labelled "Project Examples".
 */
export const hasApprovedCaseStudies = false;
export const projectsLabel = hasApprovedCaseStudies ? 'Projects' : 'Project Examples';

/**
 * Every indexable page, in sitemap order, with the short name used in its breadcrumb. The sitemap
 * (src/pages/sitemap.xml.ts) and the structured data both read this list, and the layout stops the build if a page
 * passes a `path` that is not in it. The 404 page is deliberately absent: it never has a path.
 */
export const pages = [
  { path: '/', name: 'Home' },
  { path: '/services/', name: 'Services' },
  { path: '/projects/', name: projectsLabel },
  { path: '/how-we-work/', name: 'How We Work' },
  { path: '/about/', name: 'About' },
  { path: '/contact/', name: 'Contact' },
  { path: '/privacy/', name: 'Privacy notice' },
] as const;

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const nav: NavItem[] = [
  { label: 'Services', href: '/services/' },
  { label: projectsLabel, href: '/projects/' },
  { label: 'How We Work', href: '/how-we-work/' },
  {
    label: 'About',
    href: '/about/',
    children: [
      { label: 'About Braid & Hall', href: '/about/' },
      { label: 'Leadership Team', href: '/about/#leadership-team' },
    ],
  },
];

export const footerLinks = {
  explore: [
    { label: 'Services', href: '/services/' },
    { label: projectsLabel, href: '/projects/' },
    { label: 'How We Work', href: '/how-we-work/' },
    { label: 'About', href: '/about/' },
    { label: 'Leadership Team', href: '/about/#leadership-team' },
  ],
  enquire: [
    { label: 'Discuss your project', href: '/contact/' },
    { label: 'Frequently asked questions', href: '/how-we-work/#faq' },
    { label: 'Privacy', href: '/privacy/' },
  ],
};
