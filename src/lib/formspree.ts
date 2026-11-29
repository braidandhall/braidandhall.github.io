/**
 * Enquiry form configuration, resolved at build time.
 *
 * FORMSPREE_ENDPOINT is public configuration (it is visible in the built HTML).
 * Set it as a GitHub Actions repository variable. Until it is a valid Formspree
 * endpoint the form renders an honest "unavailable" state with no submission.
 */
const FORMSPREE_PATTERN = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]{6,}$/;

export type EnquiryConfig =
  | { state: 'ready'; action: string; mock: boolean }
  | { state: 'unavailable'; reason: 'missing' | 'invalid' };

export function resolveEnquiryConfig(): EnquiryConfig {
  const raw = (process.env.FORMSPREE_ENDPOINT ?? '').trim();

  // Local development only: point at scripts/dev-mock.mjs. Never honoured in CI or production builds.
  const mock = (process.env.FORMSPREE_DEV_MOCK ?? '').trim();
  if (mock && !process.env.CI && /^http:\/\/(localhost|127\.0\.0\.1):\d+\/f\/mock$/.test(mock)) {
    return { state: 'ready', action: mock, mock: true };
  }

  if (!raw) return { state: 'unavailable', reason: 'missing' };
  if (!FORMSPREE_PATTERN.test(raw)) {
    console.warn(
      '[enquiry] FORMSPREE_ENDPOINT is set but is not an https://formspree.io/f/<FORM_ID> URL. ' +
        'The enquiry form will render as unavailable.',
    );
    return { state: 'unavailable', reason: 'invalid' };
  }
  return { state: 'ready', action: raw, mock: false };
}
