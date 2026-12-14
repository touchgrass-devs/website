'use client';

import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUp, Plus } from '@phosphor-icons/react';
import { LogoMark, scrollToHash } from './Nav';

const SERVICES = [
  {
    title: 'Immersive web design & development',
    description:
      'We design and develop modern, high-performance websites that combine exceptional user experience with reliable engineering, tailored to reflect your brand.',
    items: [
      ['Brand platforms', 'Professional sites that build credibility and communicate your brand clearly.'],
      ['Interactive UI', 'Smooth animations and micro-interactions, with 3D built in Three.js when it earns its cost.'],
      ['Landing pages', 'Fast, conversion-focused pages optimized for search and accessibility.'],
      ['Modernization', 'Outdated sites rebuilt clean, responsive, and easy to maintain.'],
    ],
  },
  {
    title: 'Web applications & client portals',
    description:
      'We build secure, browser-based applications that simplify business operations and organize data through intuitive interfaces, powered by modern cloud platforms.',
    items: [
      ['Dashboards', 'Real-time charts and reports that make business data easy to read.'],
      ['Client portals', 'Private portals for customers or staff to manage accounts and track progress.'],
      ['Admin panels', 'Custom CMS tools your team can use without touching code.'],
      ['Cloud data', 'Reliable auth, storage, and sync built on Supabase or Firebase.'],
    ],
  },
  {
    title: 'AI integration & workflow automation',
    description:
      'We integrate modern AI capabilities and automation into your digital products to cut repetitive work and streamline business processes through reliable API-driven solutions.',
    items: [
      ['AI assistants', 'Generate emails, reports, and docs using OpenAI, Anthropic, or Gemini.'],
      ['Knowledge search', 'Searchable knowledge bases that surface answers from your own docs.'],
      ['Automation', 'Automate form processing, notifications, and routine admin work.'],
      ['API integration', 'Connect Stripe, calendars, CRMs, and other tools you already use.'],
    ],
  },
  {
    title: 'Performance, maintenance & support',
    description:
      'Launching a product is only the beginning. We provide ongoing improvements and technical support so your website or application keeps performing reliably as you grow.',
    items: [
      ['Performance', 'Faster load times and smoother interactions across every device.'],
      ['Enhancements', 'New features shipped as your product and needs keep growing.'],
      ['Bug fixes', 'Issues resolved fast, with compatibility kept current.'],
      ['Monitoring', 'Analytics and uptime tracking so you always know what is happening.'],
    ],
  },
];

const STACK = [
  {
    title: 'Frontend engineering',
    description: 'Fast, responsive interfaces with considered motion — built to feel premium, not templated.',
    tools: ['React', 'Next.js', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'GSAP', 'Three.js'],
  },
  {
    title: 'Backend & cloud',
    description: 'Scalable services and managed cloud data that stay dependable as usage grows.',
    tools: ['Node.js', 'Express.js', 'Firebase', 'Supabase', 'MySQL'],
  },
  {
    title: 'AI & automation',
    description: 'Model APIs and automated workflows that cut repetitive work and connect the tools you rely on.',
    tools: ['OpenAI', 'Anthropic', 'Google Gemini'],
  },
  {
    title: 'Tools & delivery',
    description: 'Version control, design handoff, and deployment pipelines that keep every release smooth.',
    tools: ['Git', 'GitHub', 'Figma', 'Vercel', 'Netlify'],
  },
];

const STEPS = [
  [
    'Discover',
    'A call to understand the business behind the brief: who it’s for, what it has to do, and what success looks like. You leave with a clear scope and a milestone-based quote.',
  ],
  [
    'Design',
    'Layout, type, motion and interaction, designed and reviewed with you before any production code is written. Nothing gets built on a guess.',
  ],
  [
    'Build',
    'Clean, tested code shipped in milestones you can click through on a live preview. You see progress as it happens, not in one reveal at the end.',
  ],
  [
    'Launch & care',
    'Deployment, performance tuning and analytics on launch day, then ongoing support so the product keeps up as you grow.',
  ],
];

const FAQS = [
  [
    'How much does a project cost?',
    'It depends on scope, so we quote each project after the first call. Pricing is milestone-based: you pay for defined pieces of work as they’re delivered, with no hidden markups.',
  ],
  [
    'How long does it take?',
    'Also scope-dependent. Your quote comes with a timeline broken into milestones, and if something will take longer than planned, you hear it from us first.',
  ],
  [
    'Who owns the code?',
    'You do. Once the project is paid, the code, designs and accounts are yours, and we hand over the repository and the keys.',
  ],
  [
    'Can you work with our existing site or team?',
    'Yes. We can modernize what you already have, extend an existing codebase, or work alongside your in-house developers.',
  ],
  [
    'What happens after launch?',
    'As much or as little as you need: performance work, new features, bug fixes and monitoring, on an ongoing basis.',
  ],
  [
    'What do you need from us to start?',
    'A few lines on what you’re building and roughly when you need it. The form below is enough.',
  ],
];

const RULES = [
  [
    'Absolute craftsmanship',
    'No generic presets, no template shortcuts. Every curve, transition, and breakpoint is deliberate, built to hold up under real use, not just a first screenshot.',
  ],
  [
    'Pragmatic engineering',
    'Exceptional design is wasted without speed. We build on lean foundations, engineered for 95+ Lighthouse scores and load times nobody has to wait through.',
  ],
  [
    'Literal, honest pricing',
    'No hidden agency markups, no buzzwords to inflate an invoice. Transparent, milestone-based pricing tied directly to what the work is actually worth to you.',
  ],
  [
    'Deliberate user experience',
    'Every interaction earns its place. No dark patterns, no attention-farming loops, no clutter dressed up as features — just calm, legible products people actually want to come back to.',
  ],
];

// Content is visible by default; GSAP only enhances it on first entry.
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          filter: 'blur(10px)',
          duration: 1.1,
          ease: 'expo.out',
          delay: Number(el.dataset.reveal) || 0,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });
    return () => ctx.revert();
  }, []);
}

const container = 'mx-auto w-full max-w-[1280px] px-6 md:px-12';

export function Hero() {
  return (
    <section id="top" data-chapter="0" className="relative flex min-h-[100svh] items-end pb-24 pt-32 lg:items-center lg:pb-0">
      <div className={`${container} grid grid-cols-12`}>
        <div className="col-span-12 lg:col-span-6">
          <h1 className="t-display text-bone" data-reveal="0.2">
            Clean engineering, <span className="text-saffron">modern design.</span>
          </h1>
          <p className="t-body mt-8 max-w-[30rem] text-mist" data-reveal="0.35">
            Touch grass. Then build something great. A quiet space for software craftsmanship, bespoke interfaces, and
            dependable engineering.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-8" data-reveal="0.5">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('#contact');
              }}
              className="btn-iris"
            >
              Start a project
            </a>
            <a
              href="#services"
              onClick={(e) => {
                e.preventDefault();
                scrollToHash('#services');
              }}
              className="group inline-flex items-center gap-2 text-[15px] text-ash transition-colors hover:text-bone"
            >
              See what we build
              <ArrowDown size={14} className="transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Manifesto() {
  return (
    <section id="manifesto" data-chapter="1" className="relative flex min-h-[120svh] items-center py-[20vh]">
      <div className={container}>
        <p className="t-h2 max-w-[60rem] text-bone" data-reveal>
          We’re four developers who build like it matters, <span className="text-ash">then log off.</span>
        </p>
        <div className="mt-16 grid gap-10 md:grid-cols-2 lg:max-w-[64rem]">
          <p className="t-body text-mist" data-reveal="0.1">
            You talk directly to the people writing your code. No account managers, no hand-offs, no game of telephone between
            your idea and what goes live.
          </p>
          <p className="t-body text-mist" data-reveal="0.18">
            Logging off is part of the process. Rested people catch the bugs that tired people ship, and fresh eyes are how
            good work becomes great work.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Process() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = document.querySelectorAll('[data-step-index]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(Number(en.target.dataset.stepIndex));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="process" data-chapter="3" className="relative pt-[30vh]">
      <div className={`${container} grid grid-cols-12`}>
        <div className="col-span-12 lg:col-span-6">
          <h2 className="t-h2 text-bone" data-reveal>
            From first call to launch, and after.
          </h2>
          <ol className="mt-[8vh]">
            {STEPS.map(([t, d], i) => (
              <li
                key={t}
                data-step-index={i}
                data-focus-index={i}
                className={`flex min-h-[60vh] flex-col justify-center transition-opacity duration-700 ${
                  active === i ? 'opacity-100' : 'opacity-30'
                }`}
              >
                <span className="t-label tabular-nums text-saffron">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="t-h3 mt-4 text-bone">{t}</h3>
                <p className="t-body mt-5 max-w-[32rem] text-mist">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" data-chapter="6" className="relative pt-[30vh]">
      <div className={`${container} grid grid-cols-12`}>
        <div className="col-span-12 lg:col-span-6">
          <h2 className="t-h2 text-bone" data-reveal>
            Questions, answered straight.
          </h2>
          <div className="mt-16 border-t border-white/10">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group border-b border-white/10">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[19px] text-bone transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus size={16} className="shrink-0 text-ash transition-transform duration-500 ease-out-expo group-open:rotate-45" />
                </summary>
                <p className="max-w-[34rem] pb-7 text-[16px] font-extralight leading-relaxed text-mist">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = document.querySelectorAll('[data-service-index]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(Number(en.target.dataset.serviceIndex));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="services" data-chapter="2" className="relative pt-[30vh]">
      <div className={`${container} grid grid-cols-12`}>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h2 className="t-h2 text-bone" data-reveal>
            One team, every layer of the build.
          </h2>
          <div className="mt-[12vh]">
            {SERVICES.map((s, i) => (
              <article
                key={s.title}
                data-service-index={i}
                data-focus-index={i}
                className={`flex min-h-[80vh] flex-col justify-center py-16 transition-opacity duration-700 lg:min-h-[90vh] ${
                  active === i ? 'opacity-100' : 'opacity-30'
                }`}
              >
                <h3 className="t-h3 text-bone">{s.title}</h3>
                <p className="t-body mt-6 max-w-[34rem] text-mist">{s.description}</p>
                <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
                  {s.items.map(([t, d]) => (
                    <div key={t}>
                      <dt className="text-[17px] text-bone">{t}</dt>
                      <dd className="mt-2 text-[15px] font-light leading-relaxed text-ash">{d}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Expertise() {
  return (
    <section id="expertise" data-chapter="4" className="relative pb-[20vh] pt-[30vh]">
      <div className={`${container} grid grid-cols-12`}>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h2 className="t-h2 text-bone" data-reveal>
            Depth across the stack, not just the surface.
          </h2>
          <p className="t-body mt-8 max-w-[32rem] text-mist" data-reveal="0.1">
            Four disciplines, one team — frontend craft, cloud systems, AI integration, and the tools that keep every release
            shipping smoothly.
          </p>
          <ol className="mt-24 space-y-20">
            {STACK.map((s, i) => (
              <li key={s.title} data-reveal={i * 0.05}>
                <h3 className="t-h4 text-bone">{s.title}</h3>
                <p className="mt-3 max-w-[30rem] text-[16px] font-extralight leading-relaxed text-mist">{s.description}</p>
                <p className="mt-5 text-[14px] leading-relaxed text-ash">{s.tools.join('  ·  ')}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Philosophy() {
  return (
    <section id="philosophy" data-chapter="5" className="relative pb-[48vh] pt-[30vh]">
      <div className={container}>
        <div className="max-w-[46rem]">
          <h2 className="t-h2 text-bone" data-reveal>
            Before the pixels, the ground rules.
          </h2>
          <p className="t-body mt-8 max-w-[32rem] text-mist" data-reveal="0.1">
            Four commitments run underneath everything we build. No exceptions, no fine print, regardless of project size.
          </p>
        </div>
        <div className="mt-24 grid gap-x-20 gap-y-16 md:grid-cols-2 lg:max-w-[64rem]">
          {RULES.map(([t, d], i) => (
            <div key={t} data-reveal={i * 0.06}>
              <h3 className="t-h4 text-bone">{t}</h3>
              <p className="mt-4 text-[16px] font-extralight leading-relaxed text-mist">{d}</p>
            </div>
          ))}
        </div>
        <p className="t-h3 mt-[22vh] max-w-[44rem] text-bone" data-reveal>
          Great software is not just functional. It’s intuitive, refined, and <span className="text-saffron">built to last.</span>
        </p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative z-10 pb-10 pt-24">
      <div className={`${container} flex flex-col gap-10 md:flex-row md:items-end md:justify-between`}>
        <div>
          <div className="flex items-center gap-2.5 text-bone">
            <LogoMark className="h-5 w-5 text-iris" />
            <span className="text-[15px]">
              Touchgrass<span className="text-ash">.devs</span>
            </span>
          </div>
          <p className="mt-4 text-[15px] font-extralight text-mist">Touch grass. Then build something great.</p>
        </div>
        <div className="flex items-center gap-8 text-[14px] text-ash">
          <span>© {new Date().getFullYear()} touchgrass.devs</span>
          <button
            type="button"
            onClick={() => scrollToHash('#top')}
            className="inline-flex items-center gap-2 transition-colors hover:text-bone"
          >
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
