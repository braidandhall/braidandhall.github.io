/** Option lists for the enquiry form. The value sent to Formspree is the label text unless a value is given. */

/**
 * Subject of the message. The chosen value becomes the email subject line (Formspree's `_subject` field), so a
 * privacy request stands out in the inbox. `key` drives behaviour: only "project" shows the project fields.
 * The privacy page links to /contact/?subject=privacy, which preselects the option with key "privacy".
 */
export const subjects = [
  { key: 'project', label: 'Project enquiry', value: 'Braid & Hall: Project enquiry' },
  { key: 'privacy', label: 'Privacy request', value: 'Braid & Hall: Privacy request' },
  { key: 'partnership', label: 'Partnership or referral', value: 'Braid & Hall: Partnership or referral' },
  { key: 'general', label: 'General question', value: 'Braid & Hall: General question' },
  { key: 'other', label: 'Something else', value: 'Braid & Hall: Other' },
];

export const projectTypes = [
  'Kitchen extension',
  'Ground-floor structural remodelling',
  'Substantial renovation',
  'A combination of these',
  'Something else',
  'Unsure',
];

export const designStages = [
  'Just an idea so far',
  'Working with an architect',
  'I have drawings or plans',
  'Planning permission or building warrant already in place',
  'Unsure',
];

// Bands are user choices only. Lex to confirm they suit the business before launch.
export const budgetRanges = [
  'Under £100,000',
  '£100,000 to £200,000',
  '£200,000 to £350,000',
  '£350,000 to £500,000',
  'Over £500,000',
  'Unsure, or prefer to discuss',
];

export const timings = [
  'As soon as possible',
  'Within 3 months',
  '3 to 6 months',
  '6 to 12 months',
  'More than 12 months',
  'Unsure',
];
