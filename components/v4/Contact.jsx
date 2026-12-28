'use client';

import { memo, useEffect, useState } from 'react';
import { Slot, hover } from './Sections';

const TYPES = ['Website', 'Web app', 'AI & automation', 'Ongoing support'];
const EMAIL = 'team@touchgrassdevs.foo'; // placeholder inbox, confirm before launch

function Field({ id, label, error, className = '', children }) {
  return (
    <div className={`cell ${className}`} data-error={error ? '' : undefined}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="cell-error">{error}</p>}
    </div>
  );
}

export const Contact = memo(function Contact({ setHot, drive }) {
  const [form, setForm] = useState({ name: '', email: '', types: [], message: '' });
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const hasName = !!form.name.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const hasMessage = !!form.message.trim();
  const errors = tried
    ? {
        name: !hasName && 'Enter your name.',
        email: !form.email.trim() ? 'Enter your email.' : !validEmail && 'Enter a valid email address.',
        message: !hasMessage && 'Tell us a bit about the project.',
      }
    : {};

  // The letter moves towards the box with each finished field, and goes in once it is sent.
  const done = (hasName + validEmail + hasMessage) / 3;
  useEffect(() => { drive('fill', done); }, [done, drive]);
  useEffect(() => { drive('sent', status === 'sent' ? 1 : 0, 2); }, [status, drive]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggle = (t) => setForm((f) => ({ ...f, types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t] }));
  const aria = (k) => ({ id: `c-${k}`, value: form[k], onChange: set(k), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `c-${k}-error` : undefined });

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!hasName || !validEmail || !hasMessage) {
      document.getElementById(!hasName ? 'c-name' : !validEmail ? 'c-email' : 'c-message').focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, projectTypes: form.types, message: form.message, reference: e.target.reference.value }),
      });
      const data = await res.json().catch(() => ({}));
      setStatus(res.ok && data.success ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="night contact">
      <div className="contact-text">
        <h2 className="h1 ruled">Tell us what you’re building.</h2>
        <p className="body mt-6">We read every message ourselves. Usually a reply within a couple of business days.</p>
        <p className="mt-5 flex flex-wrap gap-x-8">
          <a className="navlink" href={`mailto:${EMAIL}`} {...hover('post', setHot)}>{EMAIL}</a>
          <a className="navlink" href="https://github.com/touchgrasscodes" target="_blank" rel="noreferrer">@touchgrasscodes</a>
        </p>
      </div>
      <Slot id="contact" night label="A post box with its door open, and a letter waiting in front of it." className="contact-fig" />
      <div className="sheet block">
        {status === 'sent' ? (
          <div className="sent" role="status">
            <p className="h2">Message received.</p>
            <p className="body mt-4">Thanks, {form.name.trim().split(' ')[0]}. We’ll get back to you soon.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <Field id="c-name" label="Name" error={errors.name}>
              <input {...aria('name')} placeholder="Your name" autoComplete="name" maxLength={100} />
            </Field>
            <Field id="c-email" label="Email" error={errors.email}>
              <input {...aria('email')} type="email" placeholder="you@company.com" autoComplete="email" maxLength={200} />
            </Field>
            <fieldset className="cell wide">
              <legend>Project type (optional)</legend>
              <div className="types">
                {TYPES.map((t) => (
                  <button key={t} type="button" aria-pressed={form.types.includes(t)} onClick={() => toggle(t)}>
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M1 4h18M1 16h18M4 1v18M16 1v18" />
                      <path className="tick" pathLength="1" d="M6 10l3 3.500L15 5" />
                    </svg>
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <Field id="c-message" label="Message" error={errors.message} className="wide">
              <textarea {...aria('message')} rows={4} maxLength={5000} placeholder="What are you trying to build, and what timeline are you working with?" />
            </Field>
            {/* People never see this field; bots fill it in, and the server drops their message. */}
            <input name="reference" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="cell wide send">
              <button type="submit" disabled={status === 'sending'} className="btn btn-solid" {...hover('post', setHot)}>
                <span className="btn-fill" aria-hidden="true" />
                <span className="relative">{status === 'sending' ? 'Sending…' : 'Send message'}</span>
              </button>
              {status === 'error' && (
                <p role="alert">
                  That didn’t go through. Email us at <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
});
