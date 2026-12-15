'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlockMark, scrollToHash } from './Nav';
import { SERVICES } from './content';

const container = 'relative mx-auto w-full max-w-[1200px] px-6 lg:px-8';
// Text sits above the fixed 3D canvas; on mobile it carries the paper so the plot slides under it.
const paper = 'relative z-[2] bg-white lg:bg-transparent';

// Content is visible by default; GSAP only enhances it.
export function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-line] > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, delay: 0.15 });
      gsap.from('[data-hero-fade]', { y: 14, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.55 });
      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 18,
          opacity: 0,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });
    return () => ctx.revert();
  }, []);
}

const go = (href) => (e) => {
  e.preventDefault();
  scrollToHash(href);
};

export function Hero() {
  return (
    <section id="top" data-scene="hero" className="relative flex min-h-[100svh] flex-col justify-end pb-12 pt-[72px] lg:justify-center lg:pb-0">
      <div className={container}>
        <div className={`${paper} pt-6 lg:w-[46%] lg:pt-0`}>
          <h1 className="t-display">
            <span className="line" data-hero-line>
              <span>Build like it matters.</span>
            </span>
            <span className="line" data-hero-line>
              <span>
                Then <span className="text-[var(--green-text)]">touch grass.</span>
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
          <p className="t-cap mt-8 hidden text-[var(--steel)] sm:block" data-hero-fade>
            You talk directly to the people writing your code.
          </p>
        </div>
      </div>
    </section>
  );
}

const SCENE_KEYS = ['web', 'apps', 'ai', 'support'];

export function Services() {
  return (
    <section id="services" className="relative pt-24 lg:pt-40">
      <div className={container}>
        <h2 className={`t-h1 max-w-[34rem] ${paper}`} data-reveal>
          One team, every layer of the build.
        </h2>
        {SERVICES.map((s, i) => (
          <article key={s.title} data-scene={SCENE_KEYS[i]} className="flex flex-col lg:min-h-[100svh] lg:justify-center">
            <div className="h-[56svh] lg:hidden" aria-hidden="true" />
            <div className={`${paper} pb-16 lg:w-[46%] lg:py-24`}>
              <h3 className="t-h2" data-reveal>
                {s.title}
              </h3>
              <p className="t-body mt-4 max-w-[34rem] text-[var(--steel)]" data-reveal>
                {s.description}
              </p>
              <dl className="mt-10 grid gap-x-8 sm:grid-cols-2">
                {s.items.map(([t, d]) => (
                  <div key={t} className="border-t border-[var(--fog)] py-5" data-reveal>
                    <dt className="flex items-center gap-2.5 text-[16px] font-bold">
                      <BlockMark className="h-[18px] w-[18px] shrink-0 text-[var(--violet)]" fill="var(--lavender-cream)" />
                      {t}
                    </dt>
                    <dd className="t-sm mt-2 text-[var(--steel)]">{d}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
