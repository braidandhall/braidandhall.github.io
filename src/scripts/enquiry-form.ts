/**
 * Progressive enhancement for the enquiry form.
 * Without JavaScript the form posts natively to Formspree (baseline).
 * With JavaScript it validates inline, submits asynchronously and shows
 * pending, success, validation, network and provider-error states.
 */

type FieldEl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const FIELD_LABELS: Record<string, string> = {
  name: 'your name',
  email: 'your email address',
  project_location: 'the project postcode or area',
  project_type: 'a project type',
  message: 'a short description of your project',
};

const REQUIRED_MESSAGES: Record<string, string> = {
  name: 'Enter your name.',
  email: 'Enter your email address.',
  project_location: 'Enter the project postcode or area.',
  project_type: 'Select a project type.',
  message: 'Tell us a little about your project.',
};

const TIMEOUT_MS = 20000;

function init() {
  const form = document.getElementById('enquiry-form') as HTMLFormElement | null;
  if (!form) return;

  const endpoint = form.dataset.endpoint ?? '';
  const status = document.getElementById('form-status') as HTMLElement;
  const summary = document.getElementById('form-summary') as HTMLElement;
  const submit = document.getElementById('submit-button') as HTMLButtonElement;
  const fields = Array.from(form.querySelectorAll<FieldEl>('input[name], select[name], textarea[name]')).filter(
    (el) => el.type !== 'hidden' && el.name !== '_gotcha',
  );
  let pending = false;

  // We provide our own accessible messages, so switch off the browser's native bubbles.
  form.noValidate = true;

  const errorEl = (el: FieldEl) => document.getElementById(`${el.id}-error`) as HTMLElement | null;

  function messageFor(el: FieldEl): string {
    const v = el.validity;
    if (v.valueMissing || (el.required && !el.value.trim())) return REQUIRED_MESSAGES[el.name] ?? 'Complete this field.';
    if (v.typeMismatch && el.type === 'email') return 'Enter an email address in the format name@example.com.';
    return '';
  }

  function setFieldError(el: FieldEl, message: string) {
    const target = errorEl(el);
    if (!target) return;
    if (message) {
      el.setAttribute('aria-invalid', 'true');
      target.textContent = message;
      target.hidden = false;
    } else {
      el.removeAttribute('aria-invalid');
      target.textContent = '';
      target.hidden = true;
    }
  }

  function clearSummary() {
    summary.hidden = true;
    summary.replaceChildren();
  }

  function showSummary(heading: string, items: { text: string; fieldId?: string }[], intro?: string) {
    summary.replaceChildren();
    const h = document.createElement('h3');
    h.textContent = heading;
    summary.append(h);
    if (intro) {
      const p = document.createElement('p');
      p.textContent = intro;
      summary.append(p);
    }
    if (items.length) {
      const ul = document.createElement('ul');
      ul.className = 'tick-list';
      for (const item of items) {
        const li = document.createElement('li');
        if (item.fieldId) {
          const a = document.createElement('a');
          a.href = `#${item.fieldId}`;
          a.textContent = item.text;
          a.addEventListener('click', (event) => {
            event.preventDefault();
            document.getElementById(item.fieldId!)?.focus();
          });
          li.append(a);
        } else {
          li.textContent = item.text;
        }
        ul.append(li);
      }
      summary.append(ul);
    }
    summary.hidden = false;
    summary.focus();
  }

  function showStatus(kind: 'pending' | 'success', html: (root: HTMLElement) => void, focus = false) {
    status.dataset.kind = kind;
    status.replaceChildren();
    html(status);
    status.hidden = false;
    if (focus) status.focus();
  }

  function hideStatus() {
    status.hidden = true;
    status.replaceChildren();
    delete status.dataset.kind;
  }

  function validate(): { text: string; fieldId: string }[] {
    const problems: { text: string; fieldId: string }[] = [];
    for (const el of fields) {
      const message = messageFor(el);
      setFieldError(el, message);
      if (message) problems.push({ text: message, fieldId: el.id });
    }
    return problems;
  }

  // Re-check a field as the visitor fixes it; clear the error quietly once it is valid.
  for (const el of fields) {
    const recheck = () => {
      if (el.getAttribute('aria-invalid') === 'true') setFieldError(el, messageFor(el));
    };
    el.addEventListener('input', recheck);
    el.addEventListener('change', recheck);
  }

  function setPending(on: boolean) {
    pending = on;
    submit.setAttribute('aria-disabled', String(on));
    submit.textContent = on ? 'Sending...' : 'Send enquiry';
    submit.style.opacity = on ? '0.6' : '';
    submit.style.cursor = on ? 'progress' : '';
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pending) return;

    hideStatus();
    clearSummary();

    const problems = validate();
    if (problems.length) {
      showSummary(
        problems.length === 1 ? 'There is a problem' : `There are ${problems.length} problems`,
        problems,
        'Please fix the following, then send your enquiry again.',
      );
      return;
    }

    setPending(true);
    showStatus('pending', (root) => {
      const p = document.createElement('p');
      p.textContent = 'Sending your enquiry...';
      root.append(p);
    });

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      let data: { ok?: boolean; error?: string; errors?: { field?: string | null; message?: string }[] } | null = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.ok) {
        // Only now, once the provider has accepted the enquiry, is the input cleared.
        form.reset();
        for (const el of fields) setFieldError(el, '');
        form.hidden = true;
        showStatus(
          'success',
          (root) => {
            const h = document.createElement('h3');
            h.textContent = 'Thank you. Your enquiry has been sent.';
            const p = document.createElement('p');
            p.textContent = 'We will reply by email to talk about your project and what happens next.';
            const again = document.createElement('button');
            again.type = 'button';
            again.className = 'btn';
            again.style.marginTop = '1rem';
            again.textContent = 'Send another enquiry';
            again.addEventListener('click', () => {
              hideStatus();
              form.hidden = false;
              (document.getElementById('name') as HTMLElement | null)?.focus();
            });
            root.append(h, p, again);
          },
          true,
        );
        return;
      }

      // Provider rejected the submission.
      const fieldErrors = (data?.errors ?? []).filter((e) => e.field && fields.some((f) => f.name === e.field));
      if (fieldErrors.length) {
        const items: { text: string; fieldId?: string }[] = [];
        for (const e of fieldErrors) {
          const el = fields.find((f) => f.name === e.field)!;
          const message = messageFor(el) || `Check ${FIELD_LABELS[el.name] ?? 'this field'} and try again.`;
          setFieldError(el, message);
          items.push({ text: message, fieldId: el.id });
        }
        hideStatus();
        showSummary('There is a problem', items, 'The form service could not accept your enquiry. Your answers have been kept.');
      } else {
        hideStatus();
        showSummary(
          'We could not send your enquiry',
          [],
          `The form service returned an error (${response.status}). Your answers have been kept. Please try again in a few minutes.`,
        );
      }
    } catch (error) {
      hideStatus();
      const timedOut = error instanceof DOMException && error.name === 'AbortError';
      showSummary(
        'We could not send your enquiry',
        [],
        timedOut
          ? 'The request took too long. Your answers have been kept. Please check your connection and try again.'
          : 'We could not reach the form service. Your answers have been kept. Please check your connection and try again.',
      );
    } finally {
      window.clearTimeout(timer);
      setPending(false);
    }
  });
}

init();
