/**
 * Leadership Team - single source for the homepage preview and the About page.
 *
 * Portraits: only portraits that the person (or Lex on their behalf) has approved for the website may be
 * published. Currently that is Lex Sobrinho, Izabela Westfal and Thiago Wondrak. Every other card uses the decorative
 * placeholder tile (initials only). The three portraits are one set: cut out, framed alike and placed on the same
 * studio backdrop (recipe in README.md, "Leadership portraits"). To add a portrait: follow that recipe at 4:5, re-encode
 * to WebP with ALL metadata stripped, add it to public/images/, add it to ALLOWED_RASTER in scripts/check-dist.mjs and
 * record it in docs/IMAGE-SOURCES.md.
 */
export interface Person {
  name: string;
  title: string;
  /** Short website copy. Must not imply statutory appointments, registrations or completed projects. */
  remit: string;
  initials: string;
  portrait?: {
    src: string;
    srcset: string;
    width: number;
    height: number;
    alt: string;
  };
}

export const leadership: Person[] = [
  {
    name: 'Lex Sobrinho',
    title: 'Founder & Managing Director',
    remit: 'Leads the business and the homeowner relationship.',
    initials: 'LS',
    portrait: {
      src: '/images/lex-sobrinho-400.webp',
      srcset: '/images/lex-sobrinho-400.webp 400w, /images/lex-sobrinho-720.webp 720w',
      width: 400,
      height: 500,
      alt: 'Portrait of Lex Sobrinho',
    },
  },
  {
    name: 'Izabela Westfal',
    title: 'Technical Director, Structural Engineering',
    remit:
      'Leads structural engineering and coordinates technical design with the appointed architect and construction team.',
    initials: 'IW',
    portrait: {
      src: '/images/izabela-westfal-400.webp',
      srcset: '/images/izabela-westfal-400.webp 400w, /images/izabela-westfal-720.webp 720w',
      width: 400,
      height: 500,
      alt: 'Portrait of Izabela Westfal',
    },
  },
  {
    name: 'Thiago Wondrak',
    title: 'Operations Director',
    remit: 'Coordinates schedules, team capacity, suppliers and procurement.',
    initials: 'TW',
    portrait: {
      src: '/images/thiago-wondrak-400.webp',
      srcset: '/images/thiago-wondrak-400.webp 400w, /images/thiago-wondrak-720.webp 720w',
      width: 400,
      height: 500,
      alt: 'Portrait of Thiago Wondrak',
    },
  },
  {
    name: 'Peter Szalai',
    title: 'Creative Director',
    remit: 'Shapes the project concept, materials, finishes and visual presentation.',
    initials: 'PS',
  },
  {
    name: 'Zoltan Szalai',
    title: 'Construction Director',
    remit:
      'Focuses on site delivery, workmanship and handover. Named site responsibility is assigned on each job.',
    initials: 'ZS',
  },
  {
    name: 'Marcin Weglicki',
    title: 'Director of Growth & Partnerships',
    remit: 'Develops referral relationships and partnerships.',
    initials: 'MW',
  },
];
