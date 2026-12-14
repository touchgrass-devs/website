'use client';

import { useState } from 'react';
import { ArrowRight, GithubLogo, EnvelopeSimple } from '@phosphor-icons/react';

const TYPES = ['Website', 'Web app', 'AI & automation', 'Ongoing support'];
const EMAIL = 'team@touchgrassdevs.foo'; // placeholder inbox, confirm before launch

const field =
  'w-full border-0 border-b border-white/20 bg-transparent px-0 pb-3 pt-2 text-[17px] font-light text-bone placeholder:text-[#8c8c8c] transition-colors duration-300 focus:border-iris focus:outline-none focus:ring-0';

export default function ContactV2() {
  const [form, setForm] = useState({ name: '', email: '', types: [], message: '' });
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const errors = tried
    ? {
        name: !form.name.trim() && 'Enter your name.',
        email: !form.email.trim() ? 'Enter your email.' : !validEmail && 'Enter a valid email address.',
        message: !form.message.trim() && 'Tell us a bit about the project.',
      }
    : {};

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggle = (t) =>
    setForm((f) => ({ ...f, types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t] }));

  const submit = async (e) => {
    e.preventDefault();
    setTried(true);
    if (!form.name.trim() || !validEmail || !form.message.trim()) return;
    setStatus('sending');
    try {
      const res = await fetch(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, projectTypes: form.types, message: form.message }),
      });
      const data = await res.json().catch(() => ({}));
      setStatus(res.ok && data.success ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" data-shape="portal" className="relative pb-[16vh] pt-[24vh]">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-12 px-6 md:px-12">
        <div className="col-span-12 lg:col-span-6">
          <h2 className="t-h2 text-bone" data-reveal>
            Tell us what you’re building.
          </h2>
          <p className="t-body mt-8 max-w-[30rem] text-mist" data-reveal="0.1">
            We read every message ourselves. Usually a reply within a couple of business days.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]" data-reveal="0.15">
            <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 text-saffron transition-opacity hover:opacity-80">
              <EnvelopeSimple size={16} /> {EMAIL}
            </a>
            <a
              href="https://github.com/touchgrasscodes"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-ash transition-colors hover:text-bone"
            >
              <GithubLogo size={16} /> @touchgrasscodes
            </a>
          </div>

          {status === 'sent' ? (
            <div className="mt-20" role="status">
              <p className="t-h3 text-bone">Message received.</p>
              <p className="t-body mt-4 text-mist">Thanks, {form.name.split(' ')[0]}. We’ll get back to you soon.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-20 space-y-12">
              <div className="grid gap-12 sm:grid-cols-2">
                <label className="block">
                  <span className="t-label text-ash">Name</span>
                  <input className={field} value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" aria-invalid={!!errors.name} />
                  {errors.name && <span className="mt-2 block text-[13px] text-saffron">{errors.name}</span>}
                </label>
                <label className="block">
                  <span className="t-label text-ash">Email</span>
                  <input
                    className={field}
                    type="email"
                    value={form.email}
                    onChange={set('email')}
                    placeholder="you@company.com"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && <span className="mt-2 block text-[13px] text-saffron">{errors.email}</span>}
                </label>
              </div>

              <fieldset>
                <legend className="t-label text-ash">Project type (optional)</legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {TYPES.map((t) => {
                    const on = form.types.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggle(t)}
                        className={`h-10 rounded-full border px-5 text-[14px] transition-colors duration-300 ${
                          on ? 'border-bone bg-bone text-void' : 'border-white/20 text-mist hover:border-white/50 hover:text-bone'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="block">
                <span className="t-label text-ash">Message</span>
                <textarea
                  rows={4}
                  className={`${field} resize-none`}
                  value={form.message}
                  onChange={set('message')}
                  placeholder="What are you trying to build, and what timeline are you working with?"
                  aria-invalid={!!errors.message}
                />
                {errors.message && <span className="mt-2 block text-[13px] text-saffron">{errors.message}</span>}
              </label>

              <div className="flex flex-wrap items-center gap-6">
                <button type="submit" disabled={status === 'sending'} className="btn-iris group disabled:opacity-60">
                  {status === 'sending' ? 'Sending…' : 'Send message'}
                  <ArrowRight size={14} className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5" />
                </button>
                {status === 'error' && (
                  <p className="text-[14px] text-mist" role="alert">
                    That didn’t go through. Email us at <a className="text-saffron" href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
