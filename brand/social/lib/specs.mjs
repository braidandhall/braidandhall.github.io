// Platform sizes and safe zones: the single source of truth for what gets generated.
//
// Sizes were checked on 2026-11-29. "official" means read from the platform's own help page that day; "reported" means
// the platform's page could not be read by a script and the figure comes from search results quoting it or from
// guides that agree with each other. See README.md "Sources and what could not be confirmed".
//
// All numbers are px at 1x. Safe zones are where text, the logo and anything else that must be seen has to stay;
// decoration (the line drawing, the ground line) may run outside them.
export const CHECKED = '2026-11-29';

const R = (x, y, w, h) => ({ x, y, w, h });

/** Circle-crop avatar: content must sit inside a circle this share of the width. */
const AVATAR_SAFE = { circle: 0.84 };

export const PLATFORMS = [
  {
    id: 'linkedin',
    name: 'LinkedIn',
    items: [
      {
        id: 'linkedin-profile', label: 'Page logo', kind: 'avatar', w: 400, h: 400, scales: [1, 2, 3],
        purpose: 'Company Page logo. Shown square on the Page and as a circle or rounded square in feeds and comments.',
        safe: AVATAR_SAFE, source: 'official', note: '400 x 400 recommended, 268 x 268 minimum, PNG or JPEG, up to 3 MB.',
      },
      {
        id: 'linkedin-cover', label: 'Page cover', kind: 'cover', w: 1512, h: 256, scales: [1, 2],
        purpose: 'Company Page cover banner. The Page logo overlaps the lower left.',
        safe: R(189, 31, 1134, 194), keepout: [{ ...R(0, 110, 210, 146), label: 'Logo overlaps' }], source: 'official',
        note: '1512 x 256 is both the minimum and the recommended size, up to 3 MB.',
      },
      {
        id: 'linkedin-post', label: 'Post / link image', kind: 'post', w: 1200, h: 627, scales: [1, 2], light: true,
        purpose: 'Image post or shared-link image (1.91:1).',
        safe: R(72, 48, 1056, 531), source: 'official', note: '1200 x 627 (1.91:1) for images added to a post with a link.',
      },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    items: [
      {
        id: 'facebook-profile', label: 'Page profile picture', kind: 'avatar', w: 320, h: 320, scales: [1, 2, 3],
        purpose: 'Page profile picture. Displayed as a circle, about 176 px on computers and 196 px on phones.',
        safe: AVATAR_SAFE, source: 'reported', note: 'Upload at least 320 x 320. Larger squares stay sharper on high-density screens, hence 2x and 3x.',
      },
      {
        id: 'facebook-cover', label: 'Page cover photo', kind: 'cover', w: 851, h: 315, scales: [1, 2],
        purpose: 'Page cover. Desktop shows 820 x 312, phones show a centred 16:9 crop (640 x 360); the profile picture overlaps the lower left.',
        safe: R(146, 24, 560, 267), keepout: [{ ...R(0, 215, 340, 100), label: 'Profile picture overlaps' }], source: 'reported',
        note: '851 x 315 is the size Meta lists as fastest to load. The safe zone is the centred 16:9 phone crop (560 x 315), inset.',
      },
      {
        id: 'facebook-link', label: 'Shared link image', kind: 'post', w: 1200, h: 630, scales: [1, 2], light: true,
        purpose: 'Link-share image (1.91:1). Facebook takes this from the page\'s og:image when a link is posted.',
        safe: R(72, 48, 1056, 534), source: 'reported', note: 'At least 1200 x 630 for the large link preview.',
      },
      {
        id: 'facebook-post', label: 'Feed post (4:5)', kind: 'post', w: 1080, h: 1350, scales: [1, 2], light: true,
        purpose: 'Portrait feed post.', safe: R(80, 80, 920, 1190), source: 'reported', note: '1080 x 1350 (4:5).',
      },
      {
        id: 'facebook-story', label: 'Story (9:16)', kind: 'story', w: 1080, h: 1920, scales: [1, 2],
        purpose: 'Facebook Story or Reel cover. The top and bottom are covered by the app\'s own controls.',
        safe: R(64, 250, 952, 1330), keepout: [{ ...R(0, 0, 1080, 250), label: 'Profile and progress bar' }, { ...R(0, 1580, 1080, 340), label: 'Reply bar' }],
        source: 'reported', note: '1080 x 1920. Keep text out of the top 250 and bottom 340 px.',
      },
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    items: [
      {
        id: 'instagram-profile', label: 'Profile picture', kind: 'avatar', w: 320, h: 320, scales: [1, 2, 3],
        purpose: 'Profile picture. Always shown as a circle.', safe: AVATAR_SAFE, source: 'reported',
        note: 'Stored at 320 x 320 and displayed at about 110 px.',
      },
      {
        id: 'instagram-post', label: 'Feed post (4:5)', kind: 'post', w: 1080, h: 1350, scales: [1, 2],
        purpose: 'Portrait feed post. The profile grid now shows posts at 3:4, so a 4:5 post loses about 3% from each side there.',
        safe: R(94, 80, 892, 1190), source: 'reported', note: '1080 x 1350 (4:5). Instagram downsizes anything wider than 1080, so 2x is for archive and print.',
      },
      {
        id: 'instagram-story', label: 'Story / Reel cover (9:16)', kind: 'story', w: 1080, h: 1920, scales: [1, 2],
        purpose: 'Story, Reel or Reel cover.',
        safe: R(64, 250, 952, 1330), keepout: [{ ...R(0, 0, 1080, 250), label: 'Profile and progress bar' }, { ...R(0, 1580, 1080, 340), label: 'Caption and reply bar' }],
        source: 'reported', note: '1080 x 1920. Sources give different margins; 250 px top and 340 px bottom is the conservative reading.',
      },
    ],
  },
  {
    id: 'x',
    name: 'X',
    items: [
      {
        id: 'x-profile', label: 'Profile photo', kind: 'avatar', w: 400, h: 400, scales: [1, 2, 3],
        purpose: 'Profile photo. Always shown as a circle.', safe: AVATAR_SAFE, source: 'reported', note: '400 x 400, up to 2 MB.',
      },
      {
        id: 'x-header', label: 'Header image', kind: 'cover', w: 1500, h: 500, scales: [1, 2],
        purpose: 'Profile header (3:1). The profile photo overlaps the lower left and some displays trim about 60 px top and bottom.',
        safe: R(250, 70, 1000, 360), keepout: [{ ...R(0, 335, 390, 165), label: 'Profile photo overlaps' }], source: 'reported',
        note: '1500 x 500.',
      },
      {
        id: 'x-post', label: 'Post image (16:9)', kind: 'post', w: 1600, h: 900, scales: [1, 2],
        purpose: 'Single-image post, shown in full.', safe: R(96, 60, 1408, 780), source: 'reported',
        note: '1600 x 900 (16:9). Any single photo between 2:1 and 3:4 is shown uncropped.',
      },
    ],
  },
  {
    id: 'youtube',
    name: 'YouTube',
    items: [
      {
        id: 'youtube-profile', label: 'Channel icon', kind: 'avatar', w: 800, h: 800, scales: [1, 2],
        purpose: 'Channel icon. Always shown as a circle.', safe: AVATAR_SAFE, source: 'reported',
        note: '800 x 800 is the figure guides use; YouTube displays it at about 98 px.',
      },
      {
        id: 'youtube-banner', label: 'Channel banner', kind: 'cover', w: 2048, h: 1152, scales: [1, 2],
        purpose: 'Channel banner (16:9). Phones show only the centre; desktop shows a wide strip; TVs show everything.',
        safe: R(407, 407, 1235, 338), source: 'reported',
        note: '2048 x 1152 minimum. Text and logos must sit inside the central 1235 x 338. Up to 6 MB.',
      },
      {
        id: 'youtube-thumbnail', label: 'Video thumbnail', kind: 'post', w: 1280, h: 720, scales: [1, 2, 3], dark: true,
        purpose: 'Video thumbnail. The duration badge covers the bottom right.',
        safe: R(64, 40, 1152, 640), keepout: [{ ...R(1040, 640, 240, 80), label: 'Duration badge' }], source: 'official',
        note: 'YouTube recommends 3840 x 2160 (that is the 3x file); 1280 x 720 is the long-standing minimum. JPG or PNG.',
      },
    ],
  },
  {
    id: 'google',
    name: 'Google Business Profile',
    items: [
      {
        id: 'google-logo', label: 'Logo', kind: 'avatar', w: 720, h: 720, scales: [1, 2],
        purpose: 'Business logo. Shown as a circle on Search and Maps.', safe: AVATAR_SAFE, source: 'official',
        note: '720 x 720 recommended, 250 x 250 minimum, JPG or PNG, 10 KB to 5 MB.',
      },
      {
        id: 'google-cover', label: 'Cover photo', kind: 'cover', w: 1080, h: 608, scales: [1, 2], light: true,
        purpose: 'Cover photo (16:9), shown at the top of the profile and cropped differently on Search, Maps and phones.',
        safe: R(108, 61, 864, 486), source: 'reported',
        note: 'Google\'s help page gives no cover-photo size. 1080 x 608 is the common working size; keep content in the central 80%.',
      },
      {
        id: 'google-post', label: 'Update post (4:3)', kind: 'post', w: 1200, h: 900, scales: [1, 2], light: true,
        purpose: 'Image for a Business Profile update post.', safe: R(72, 54, 1056, 792), source: 'reported',
        note: '1200 x 900 (4:3) is the commonly cited size; not stated on Google\'s help page.',
      },
    ],
  },
  {
    id: 'houzz',
    name: 'Houzz',
    items: [
      {
        id: 'houzz-profile', label: 'Profile photo', kind: 'avatar', w: 1000, h: 1000, scales: [1, 2],
        purpose: 'Professional profile photo or logo. Treated as a circle crop to be safe.', safe: AVATAR_SAFE, source: 'unconfirmed',
        note: 'Houzz publishes no pixel size for the profile photo. 1000 x 1000 is the square size Houzz recommends for photos.',
      },
      {
        id: 'houzz-cover', label: 'Profile cover photo', kind: 'cover', w: 1200, h: 400, scales: [1, 2], light: true, plain: true,
        purpose: 'Large profile cover photo.', safe: R(300, 50, 600, 300), source: 'unconfirmed',
        note: 'Houzz asks for a cover photo at least 1200 px wide and does not publish the aspect ratio; 3:1 with a centred safe zone is a cautious choice.',
      },
    ],
  },
  {
    id: 'og',
    name: 'Link preview (Open Graph)',
    items: [
      {
        id: 'og-default', label: 'Default link preview', kind: 'post', w: 1200, h: 630, scales: [1, 2], light: true,
        purpose: 'Default Open Graph / Twitter card image (1.91:1) for braidandhall.uk. Used on the website: copied to public/ by publish-to-site.mjs.',
        safe: R(90, 70, 1020, 490), source: 'reported',
        note: '1200 x 630. X trims about 15 px top and bottom, so nothing important sits in the outer 70 px.',
      },
    ],
  },
];

/** Logo masters. Sizes are the 1x artboard; artboards include one cap height of clear space on every side. */
export const LOGO_VARIANTS = ['ink-on-pearl', 'pearl-on-ink', 'one-colour-ink', 'one-colour-pearl'];
export const LOGOS = [
  { id: 'logo-mark', label: 'Compact mark / avatar mark', w: 512, h: 512, purpose: 'Compact mark (the ampersand between two bronze rules) on a square artboard, for avatars and stamps.' },
  { id: 'logo-wordmark', label: 'One-line wordmark', w: 1200, h: null, purpose: 'BRAID & HALL on one line with the descriptor between two bronze rules, for headers, signatures and documents.' },
  { id: 'logo-stacked', label: 'Stacked lockup', w: 1000, h: null, purpose: 'BRAID over HALL with the ampersand between two bronze rules, then the descriptor: the primary logo, for square and portrait spaces.' },
];
export const LOGO_SCALES = [1, 2, 3];
