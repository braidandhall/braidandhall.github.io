/** Site-wide constants. Edit here; layouts and pages read from this file. */
export const site = {
  name: 'Braid & Hall',
  origin: 'https://braidandhall.uk',
  brandLine: 'Home Renovations & Bespoke Detailing',
  coverage: 'Scotland',
  primaryCta: { label: 'Discuss your project', href: '/contact/' },
  /** Existing clients' login. Lives on its own subdomain, outside this static site. */
  portalLink: { label: 'Client portal login', href: 'https://portal.braidandhall.uk/' },
  lastUpdated: '29 November 2026',
} as const;

/** Registered office. Shown in the footer and the privacy policy. */
export const office = {
  oneLine: '48 West George Street, 2nd Floor, Glasgow, G2 1BP, Scotland',
  lines: ['48 West George Street', '2nd Floor', 'Glasgow', 'G2 1BP', 'Scotland'],
} as const;

/**
 * Company registration number. Set this string once it is known; until then a visible
 * placeholder is shown in the footer and the privacy policy, and the build warns.
 */
export const companyNumber: string | null = null;
export const companyNumberText = companyNumber ?? '[to be added]';

/**
 * Flip to `true` only once permissioned case studies are published on /projects/.
 * Until then the page and navigation are labelled "Project Examples".
 */
export const hasApprovedCaseStudies = false;
export const projectsLabel = hasApprovedCaseStudies ? 'Projects' : 'Project Examples';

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
