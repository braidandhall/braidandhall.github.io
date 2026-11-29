/** Site-wide constants. Edit here; layouts and pages read from this file. */
export const site = {
  name: 'Braid & Hall',
  origin: 'https://braidandhall.uk',
  brandLine: 'Home Extensions & Renovations. Carefully Managed.',
  /** Shorter descriptor used in the masthead. */
  descriptor: 'Home Extensions & Renovations',
  coverage: 'Edinburgh and the Lothians',
  primaryCta: { label: 'Discuss your project', href: '/contact/' },
  lastUpdated: '28 November 2026',
} as const;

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
