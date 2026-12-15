'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlockMark, scrollToHash } from './Nav';
import { SERVICES, STEPS } from './content';
import { Speech, Moon, Magnifier, Pencil, Blocks, Flag, Squiggle, Ring, MarkerSwipe, TornEdge } from './Doodles';

const container = 'relative mx-auto w-full max-w-[1200px] px-6 lg:px-8';
// Text sits above the fixed 3D canvas; on mobile it carries the paper so the plot slides under it.
const paper = 'relative z-[2] -mx-6 bg-white px-6 lg:mx-0 lg:bg-transparent lg:px-0';
const ink = 'relative z-[2] -mx-6 bg-[var(--graphite)] px-6 lg:mx-0 lg:bg-transparent lg:px-0';
// Mobile window where the fixed plot shows through between blocks of text.
const Window = () => <div className="h-[56svh] lg:hidden" aria-hidden="true" />;

// Content is visible by default; GSAP only enhances it.
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-line] > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
      gsap.from('[data-hero-fade]', { y: 14, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
      // Hand-drawn strokes draw themselves when they come into view.
      gsap.utils.toArray('[data-draw]').forEach((path) => {
        const len = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', delay: 0.3, scrollTrigger: { trigger: path, start: 'top 85%', once: true } }
        );
      });
      gsap.utils.toArray('[data-swipe]').forEach((el) => {
        gsap.from(el, { scaleX: 0, transformOrigin: '0% 50%', duration: 0.9, ease: 'expo.out', delay: 0.25, scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
      });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, { y: 18, opacity: 0, duration: 0.9, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    });
    return () => ctx.revert();
  }, []);
}

const go = (href) => (e) => {
  e.preventDefault();
  scrollToHash(href);
};

const TAGS = [
  ['Websites', 'wash-lavender'],
  ['Web apps', 'wash-sky'],
  ['AI', 'wash-peach'],
  ['Support', 'wash-mint'],
];

export function Hero() {
  return (
    <section id="top" data-scene="hero" className="relative flex min-h-[100svh] flex-col justify-end pb-12 pt-[72px] lg:justify-center lg:pb-0">
      <div className="dotgrid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className={container}>
        <div className={`${paper} pt-6 lg:w-[46%] lg:pt-0`}>
          <ul className="mb-7 flex flex-wrap gap-2" data-hero-fade aria-label="What we do">
            {TAGS.map(([t, w]) => (
              <li key={t} className={`tag ${w}`}>
                {t}
              </li>
            ))}
          </ul>
          <h1 className="t-display">
            <span className="line" data-hero-line>
              <span>Build like it matters.</span>
            </span>
            <span className="line" data-hero-line>
              <span>
                Then{' '}
                <span className="scribble text-[var(--green-text)]">
                  touch grass.
                  <Squiggle className="-bottom-[0.26em] h-[0.3em]" color="var(--green)" />
                </span>
              </span>
            </span>
          </h1>
          <p className="t-body mt-6 max-w-[32rem] text-[var(--steel)]" data-hero-fade>
            Four developers, one team. We design and build websites, web apps and AI integrations, then keep them running.
            Clean engineering, modern design.
          </p>
          <div className="mt-8 flex flex-wrap gap-3" data-hero-fade>
            <a href="#contact" onClick={go('#contact')} className="btn btn-primary">
              Start a project
            </a>
            <a href="#services" onClick={go('#services')} className="btn btn-secondary">
              See what we build
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Manifesto() {
  return (
    <section id="manifesto" data-scene="manifesto" className="relative flex flex-col pt-10 lg:min-h-[100svh] lg:justify-center lg:py-32">
      <Window />
      <div className={container}>
        <div className={`${paper} lg:w-[46%]`}>
          <p className="t-h1" data-reveal>
            We’re four developers who build like it matters,{' '}
            <span className="marker">
              then log off.
              <MarkerSwipe color="var(--lavender)" />
            </span>
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="pinned wash-peach rounded-[12px] border-2 p-8" style={{ '--tilt': '-1.2deg' }} data-reveal>
              <Speech className="h-8 w-8" />
              <p className="t-sm mt-4">
                You talk directly to the people writing your code. No account managers, no hand-offs, no game of telephone
                between your idea and what goes live.
              </p>
            </div>
            <div className="pinned wash-mint rounded-[12px] border-2 p-8 sm:mt-8" style={{ '--tilt': '1.4deg' }} data-reveal>
              <Moon className="h-8 w-8" />
              <p className="t-sm mt-4">
                Logging off is part of the process. Rested people catch the bugs that tired people ship, and fresh eyes are how
                good work becomes great work.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SERVICE_LOOK = [
  ['web', 'wash-lavender', 'var(--lavender-cream)'],
  ['apps', 'wash-sky', '#fff'],
  ['ai', 'wash-peach', 'var(--peach-cream)'],
  ['support', 'wash-mint', 'var(--mint-cream)'],
];

export function Services() {
  return (
    <section id="services" className="relative pt-24 lg:pt-40">
      <div className={container}>
        <h2 className={`t-h1 max-w-[34rem] ${paper}`} data-reveal>
          One team, every layer of the build.
        </h2>
        {SERVICES.map((s, i) => {
          const [scene, wash, fill] = SERVICE_LOOK[i];
          return (
            <article key={s.title} data-scene={scene} className="flex flex-col lg:min-h-[100svh] lg:justify-center">
              <Window />
              <div className={`${paper} pb-16 lg:w-[46%] lg:py-24`}>
                <h3 className="t-h2" data-reveal>
                  {s.title}
                </h3>
                <p className="t-body mt-4 max-w-[34rem] text-[var(--steel)]" data-reveal>
                  {s.description}
                </p>
                <dl className={`${wash} mt-8 grid gap-x-8 gap-y-6 rounded-[12px] border-2 p-8 sm:grid-cols-2`} data-reveal>
                  {s.items.map(([t, d]) => (
                    <div key={t}>
                      <dt className="flex items-center gap-2.5 text-[16px] font-bold">
                        <BlockMark className="h-[18px] w-[18px] shrink-0 text-[var(--violet)]" fill={fill} />
                        {t}
                      </dt>
                      <dd className="t-sm mt-1.5 text-[var(--steel)]">{d}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const STEP_LOOK = [
  ['discover', Magnifier],
  ['design', Pencil],
  ['build', Blocks],
  ['launch', Flag],
];

export function Process() {
  return (
    <section id="process" data-theme="dark" className="relative mt-16 lg:mt-24">
      <TornEdge className="-mb-px" />
      <div className="band pb-24 pt-20 lg:pb-32 lg:pt-28">
        <div className={container}>
          <h2 className={`t-h1 max-w-[30rem] text-white ${ink}`} data-reveal>
            From first call to{' '}
            <span className="scribble">
              launch
              <Ring className="!-left-[14%] !-top-[18%] !h-[136%] !w-[128%]" color="var(--blue)" />
            </span>
            , and after.
          </h2>
          <ol>
            {STEPS.map(([title, body], i) => {
              const [scene, Icon] = STEP_LOOK[i];
              return (
                <li key={title} data-scene={scene} className="flex flex-col lg:min-h-[90svh] lg:justify-center">
                  <Window />
                  <div className={`${ink} pb-6 lg:w-[44%] lg:py-16`}>
                    <div className="band-card p-8 lg:p-10" data-reveal>
                      <div className="flex items-center justify-between">
                        <span className="grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-[var(--blue)] text-[14px] font-bold tabular-nums text-[#1d6fa8]">
                          <span className="sr-only">Step </span>
                          {i + 1}
                        </span>
                        <Icon className="h-8 w-8 text-[var(--graphite)]" />
                      </div>
                      <h3 className="t-h2 mt-6">{title}</h3>
                      <p className="t-body mt-3 text-[var(--steel)]">{body}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className={`${ink} mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-0`} data-reveal>
            <a href="#contact" onClick={go('#contact')} className="btn btn-chroma">
              Start with a call
            </a>
            <span className="t-sm text-[var(--silver)]">You leave with a clear scope and a milestone-based quote.</span>
          </div>
        </div>
      </div>
      <TornEdge flip className="-mt-px" />
    </section>
  );
}
