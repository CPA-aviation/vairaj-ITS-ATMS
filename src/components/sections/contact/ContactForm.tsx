import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import {
  EnquiryNotConfiguredError,
  formatEnquiry,
  prepareEnquiry,
  submitEnquiry,
  type EnquiryPayload,
} from '@/lib/contact/submitEnquiry';
import { isServiceValue, serviceGroups, serviceLabel } from '@/lib/contact/serviceOptions';
import s from './Contact.module.css';

type Values = { fullName: string; email: string; company: string; service: string; details: string };
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;
type Status =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success'; submitted: EnquiryPayload }
  | { kind: 'not-configured'; copied: boolean }
  | { kind: 'error'; message: string };

const EMPTY: Values = { fullName: '', email: '', company: '', service: '', details: '' };
const DETAILS_MIN = 20;
const DETAILS_MAX = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ORDER: Field[] = ['fullName', 'email', 'company', 'service', 'details'];

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.fullName.trim().length < 2) e.fullName = 'Please enter your full name.';
  else if (v.fullName.length > 100) e.fullName = 'Please keep your name under 100 characters.';
  if (!v.email.trim()) e.email = 'Please enter your business email address.';
  else if (!EMAIL.test(v.email.trim())) e.email = 'Please enter a valid email address, e.g. name@company.com.';
  if (v.company.length > 120) e.company = 'Please keep the company name under 120 characters.';
  if (!v.service) e.service = 'Please choose the service this enquiry relates to.';
  const d = v.details.trim().length;
  if (d < DETAILS_MIN) e.details = `Please describe your enquiry in at least ${DETAILS_MIN} characters.`;
  else if (v.details.length > DETAILS_MAX) e.details = `Please keep the details under ${DETAILS_MAX} characters.`;
  return e;
}

export function ContactForm() {
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const [params] = useSearchParams();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const previous = useRef<EnquiryPayload | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  /* Preselect the service from links like /contact?capability=<slug>, then tidy the URL */
  useEffect(() => {
    const wanted = params.get('capability');
    if (isServiceValue(wanted)) {
      setValues((v) => ({ ...v, service: wanted }));
      const url = new URL(window.location.href);
      url.searchParams.delete('capability');
      history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, [params]);

  useLayoutEffect(() => () => {
    const active = abortRef.current;
    abortRef.current = null;
    active?.abort();
  }, []);

  // Focus the committed outcome, never a later render via a queued callback.
  useLayoutEffect(() => {
    if (status.kind !== 'idle' && status.kind !== 'submitting') statusRef.current?.focus();
  }, [status.kind]);

  const set = (field: Field, value: string) => {
    setValues((v) => {
      const next = { ...v, [field]: value };
      if (touched[field]) setErrors(validate(next));
      return next;
    });
    if (status.kind === 'not-configured' || status.kind === 'error') setStatus({ kind: 'idle' });
  };

  const blur = (field: Field) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (abortRef.current) return; // duplicate-submit guard

    const found = validate(values);
    setErrors(found);
    setTouched({ fullName: true, email: true, company: true, service: true, details: true });
    const firstInvalid = ORDER.find((f) => found[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(firstInvalid))}`)?.focus();
      return;
    }
    // Spam trap: humans never fill the hidden field. Do nothing (and never claim success).
    if (honeypot.current?.value) return;

    const payload = prepareEnquiry({
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      service: values.service,
      serviceLabel: serviceLabel(values.service),
      details: values.details.trim(),
      source: window.location.href,
    }, previous.current);
    previous.current = payload;
    const active = new AbortController();
    abortRef.current = active;
    setStatus({ kind: 'submitting' });
    try {
      await submitEnquiry(payload, { signal: active.signal });
      if (abortRef.current === active) setStatus({ kind: 'success', submitted: payload });
    } catch (err) {
      if (abortRef.current !== active) return;
      if (err instanceof EnquiryNotConfiguredError) setStatus({ kind: 'not-configured', copied: false });
      else setStatus({ kind: 'error', message: (err as Error).message });
    } finally {
      if (abortRef.current === active) abortRef.current = null;
    }
  };

  const copy = async () => {
    if (status.kind !== 'not-configured') return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(formatEnquiry({ ...values, serviceLabel: serviceLabel(values.service) }));
      copied = true;
    } catch { /* Leave "Copy enquiry" available if clipboard access fails. */ }
    if (formRef.current) setStatus((current) => current === status ? { ...status, copied } : current);
  };

  const reset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setStatus({ kind: 'idle' });
    previous.current = null;
  };

  const err = (f: Field) => (touched[f] ? errors[f] : undefined);
  const describedBy = (f: Field, hint?: boolean) =>
    [hint ? id(`${f}-hint`) : null, err(f) ? id(`${f}-error`) : null].filter(Boolean).join(' ') || undefined;
  const submitting = status.kind === 'submitting';
  const count = values.details.length;

  if (status.kind === 'success') {
    return (
      <div className={s.result} role="status" tabIndex={-1} ref={statusRef} data-result="success">
        <span className={s.resultMark} aria-hidden="true" />
        <h3 className={s.resultTitle}>Enquiry sent.</h3>
        <p className={s.resultText}>
          Thank you, {status.submitted.fullName.split(/\s+/)[0]}. Your enquiry about {status.submitted.serviceLabel} has been received.
        </p>
        <Button variant="secondary" onClick={reset}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form ref={formRef} className={s.form} noValidate onSubmit={onSubmit} aria-describedby={id('required-note')} data-contact-form>
      <p id={id('required-note')} className={s.requiredNote} data-field>
        Fields marked <span aria-hidden="true">*</span>
        <span className="visually-hidden">with an asterisk</span> are required.
      </p>

      <div className={s.row2}>
        <div className={`${s.field} ${err('fullName') ? s.invalid : ''}`} data-field>
          <label htmlFor={id('fullName')} className={s.label}>
            Full Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={id('fullName')}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            value={values.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            onBlur={() => blur('fullName')}
            aria-invalid={Boolean(err('fullName'))}
            aria-describedby={describedBy('fullName')}
            className={s.input}
          />
          <span className={s.line} aria-hidden="true" data-line />
          {err('fullName') && (
            <p id={id('fullName-error')} className={s.error}>
              {err('fullName')}
            </p>
          )}
        </div>

        <div className={`${s.field} ${err('email') ? s.invalid : ''}`} data-field>
          <label htmlFor={id('email')} className={s.label}>
            Business Email <span aria-hidden="true">*</span>
          </label>
          <input
            id={id('email')}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(e) => set('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={Boolean(err('email'))}
            aria-describedby={describedBy('email')}
            className={s.input}
          />
          <span className={s.line} aria-hidden="true" data-line />
          {err('email') && (
            <p id={id('email-error')} className={s.error}>
              {err('email')}
            </p>
          )}
        </div>
      </div>

      <div className={s.row2}>
        <div className={`${s.field} ${err('company') ? s.invalid : ''}`} data-field>
          <label htmlFor={id('company')} className={s.label}>
            Company Name <span className={s.optional}>(optional)</span>
          </label>
          <input
            id={id('company')}
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={120}
            value={values.company}
            onChange={(e) => set('company', e.target.value)}
            onBlur={() => blur('company')}
            aria-invalid={Boolean(err('company'))}
            aria-describedby={describedBy('company')}
            className={s.input}
          />
          <span className={s.line} aria-hidden="true" data-line />
          {err('company') && (
            <p id={id('company-error')} className={s.error}>
              {err('company')}
            </p>
          )}
        </div>

        <div className={`${s.field} ${err('service') ? s.invalid : ''}`} data-field>
          <label htmlFor={id('service')} className={s.label}>
            Service Required <span aria-hidden="true">*</span>
          </label>
          <div className={s.selectWrap}>
            <select
              id={id('service')}
              name="service"
              required
              value={values.service}
              onChange={(e) => set('service', e.target.value)}
              onBlur={() => blur('service')}
              aria-invalid={Boolean(err('service'))}
              aria-describedby={describedBy('service')}
              className={`${s.input} ${s.select}`}
            >
              <option value="" disabled>
                Choose a service
              </option>
              {serviceGroups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <svg className={s.chevron} viewBox="0 0 12 8" aria-hidden="true">
              <path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </div>
          <span className={s.line} aria-hidden="true" data-line />
          {err('service') && (
            <p id={id('service-error')} className={s.error}>
              {err('service')}
            </p>
          )}
        </div>
      </div>

      <div className={`${s.field} ${err('details') ? s.invalid : ''}`} data-field>
        <label htmlFor={id('details')} className={s.label}>
          Project / Enquiry Details <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={id('details')}
          name="details"
          rows={6}
          required
          maxLength={DETAILS_MAX}
          value={values.details}
          onChange={(e) => set('details', e.target.value)}
          onBlur={() => blur('details')}
          aria-invalid={Boolean(err('details'))}
          aria-describedby={describedBy('details', true)}
          className={`${s.input} ${s.textarea}`}
        />
        <span className={s.line} aria-hidden="true" data-line />
        <div className={s.fieldFoot}>
          {err('details') ? (
            <p id={id('details-error')} className={s.error}>
              {err('details')}
            </p>
          ) : (
            <span />
          )}
          <span id={id('details-hint')} className={s.count}>
            {count} / {DETAILS_MAX}
          </span>
        </div>
      </div>

      {/* Spam trap — hidden from people and assistive technology; inert keeps it
          out of keyboard, screen-reader and autofill reach. Bots that fill it are dropped. */}
      <div className={s.trap} aria-hidden="true" inert>
        <label htmlFor={id('website')}>Website</label>
        <input ref={honeypot} id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>

      <div className={s.actions} data-field>
        <Button type="submit" variant="primary" size="large" magnetic disabled={submitting} aria-disabled={submitting}>
          {submitting ? 'Sending…' : 'Send Enquiry'}
        </Button>
        <span className={s.submitNote}>{submitting ? 'Sending your enquiry — please wait.' : ''}</span>
      </div>

      {/* Outcome messages (never claims success unless the server accepted it) */}
      <div ref={statusRef} tabIndex={-1} className={s.statusRegion} role={status.kind === 'error' || status.kind === 'not-configured' ? 'alert' : 'status'}>
        {status.kind === 'not-configured' && (
          <div className={s.notice} data-result="not-configured">
            <p className={s.noticeTitle}>Your enquiry has not been sent.</p>
            <p className={s.noticeText}>
              Online enquiries are not connected yet, so nothing was submitted. Your details are still in the form —
              you can copy them to keep a record.
            </p>
            <Button variant="link" arrow={false} onClick={copy}>
              {status.copied ? 'Copied to clipboard' : 'Copy enquiry'}
            </Button>
          </div>
        )}
        {status.kind === 'error' && (
          <div className={s.notice} data-result="error">
            <p className={s.noticeTitle}>We couldn’t confirm delivery.</p>
            <p className={s.noticeText}>{status.message} Your details are still in the form if you want to retry.</p>
          </div>
        )}
      </div>
    </form>
  );
}
