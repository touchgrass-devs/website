'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BlockMark, scrollToHash } from './Nav';
import { SERVICES, STEPS, STACK, RULES } from './content';
import {
  Speech, Moon, Magnifier, Pencil, Blocks, Flag, Ruler, Bolt, PriceTag, Smile,
  Squiggle, Ring, MarkerSwipe, TornEdge, Arrow,
} from './Doodles';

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
      gsap.from('[data-hero-fade]', { y: 14, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.55, clearProps: 'transform,opacity' });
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

// Handwritten note beside the plot (desktop only). Copy is ours, not a claim.
function Note({ children, className = '', flip = false, up = false, light = false }) {
  return (
    <div className={`pointer-events-none absolute z-[2] hidden lg:flex ${up ? 'flex-col-reverse' : 'flex-col'} ${className}`} aria-hidden="true">
      <p className={`t-hand -rotate-3 ${light ? '!text-[#d9d6cf]' : ''}`}>{children}</p>
      <Arrow flip={flip} up={up} className={`my-1 h-16 w-24 ${light ? 'text-[#d9d6cf]' : 'text-[var(--steel)]'}`} />
    </div>
  );
}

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
      <Note className="right-[7%] top-[17%]" flip>
        the four of us,
        <br />
        building
      </Note>
      <div className={container}>
        <div className={`${paper} pt-6 lg:w-[46%] lg:pt-0`}>
          <ul className="mb-7 flex flex-wrap gap-2.5" data-hero-fade aria-label="What we do">
            {TAGS.map(([t, w]) => (
              <li key={t} className={`sk tag ${w}`}>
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
          <div className="mt-9 flex flex-wrap gap-4" data-hero-fade>
            <a href="#contact" onClick={go('#contact')} className="sk btn btn-primary">
              Start a project
            </a>
            <a href="#services" onClick={go('#services')} className="sk btn btn-secondary">
              See what we build
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// A strip of tape across the page carrying the whole toolset, always drifting.
const TOOLS = STACK.flatMap((s) => s.tools);
export function Marquee() {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {TOOLS.map((t) => (
        <li key={t} className="flex items-center gap-3 px-5 text-[16px] font-semibold">
          <BlockMark className="h-4 w-4 text-[var(--graphite)]" fill="var(--mint)" />
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative z-[2] -my-2 overflow-hidden py-6 lg:py-10" aria-label="Tools we use">
      <div className="marquee-wrap sk wash-lavender card mx-[-2%] -rotate-[1.2deg] !rounded-none py-4" style={{ '--sk-dx': '0px', '--sk-dy': '7px', '--sk-rot': '0.3deg' }}>
        <div className="marquee">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}

export function Manifesto() {
  return (
    <section id="manifesto" data-scene="manifesto" className="relative flex flex-col pt-10 lg:min-h-[100svh] lg:justify-center lg:py-28">
      <Note className="right-[12%] top-[66%]" flip up>
        logged off.
        <br />
        on purpose.
      </Note>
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
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            <div className="pinned sk card wash-peach p-8" style={{ '--tilt': '-1.2deg' }} data-reveal>
              <Speech className="h-8 w-8" />
              <p className="t-sm mt-4">
                You talk directly to the people writing your code. No account managers, no hand-offs, no game of telephone
                between your idea and what goes live.
              </p>
            </div>
            <div className="pinned sk card wash-mint p-8 sm:mt-8" style={{ '--tilt': '1.4deg' }} data-reveal>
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
    <section id="services" className="relative pt-16 lg:pt-28">
      <div className={container}>
        <h2 className={`t-h1 max-w-[34rem] ${paper}`} data-reveal>
          One team, every layer of the build.
        </h2>
        {SERVICES.map((s, i) => {
          const [scene, wash, fill] = SERVICE_LOOK[i];
          return (
            <article key={s.title} data-scene={scene} className="flex flex-col lg:min-h-[86svh] lg:justify-center">
              <Window />
              <div className={`${paper} pb-14 lg:w-[46%] lg:py-16`}>
                <h3 className="t-h2" data-reveal>
                  {s.title}
                </h3>
                <p className="t-body mt-4 max-w-[34rem] text-[var(--steel)]" data-reveal>
                  {s.description}
                </p>
                <dl className={`sk card ${wash} mt-8 grid gap-x-8 gap-y-6 p-8 sm:grid-cols-2`} data-reveal>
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
                <div className="mt-6 flex flex-wrap items-center gap-2" data-reveal>
                  <span className="t-hand mr-1 !text-[1.25rem]">built with</span>
                  {STACK[i].tools.map((t) => (
                    <span key={t} className="sk tag" style={{ '--sk-o2': 0.25, '--sk-w2': '1px' }}>
                      {t}
                    </span>
                  ))}
                </div>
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
    <section id="process" data-theme="dark" className="relative mt-12 lg:mt-20">
      <TornEdge className="-mb-px" />
      <div className="band pb-24 pt-20 lg:pb-28 lg:pt-24">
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
                <li key={title} data-scene={scene} className="relative flex flex-col lg:min-h-[80svh] lg:justify-center">
                  {scene === 'design' && (
                    <Note className="right-[4%] top-[8%]" light flip>
                      still just
                      <br />a sketch
                    </Note>
                  )}
                  <Window />
                  <div className={`${ink} pb-6 lg:w-[44%] lg:py-12`}>
                    <div className="sk band-card p-8 lg:p-10" data-reveal>
                      <div className="flex items-center justify-between">
                        <span className="grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-[var(--blue)] text-[14px] font-bold tabular-nums text-[#1d6fa8]">
                          <span className="sr-only">Step </span>
                          {i + 1}
                        </span>
                        <Icon className="h-8 w-8 text-[var(--graphite)]" />
                      </div>
                      <h3 className="t-h2 mt-6">{title}</h3>
                      <p className="t-body mt-3 text-[var(--steel)]">{body}</p>
                      <ol className="mt-8 flex items-center gap-2 border-t border-dashed border-[var(--fog)] pt-5" aria-hidden="true">
                        {STEPS.map(([t], j) => (
                          <li key={t} className="flex items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full border-[1.5px] border-[#1d6fa8] ${j <= i ? 'bg-[#1d6fa8]' : ''}`} />
                            <span className={`t-cap ${j === i ? 'font-bold text-[var(--graphite)]' : 'hidden text-[var(--silver)] sm:inline'}`}>{t}</span>
                            {j < STEPS.length - 1 && <span className="h-px w-3 bg-[var(--fog)] sm:w-4" />}
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className={`${ink} mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-0`} data-reveal>
            <a href="#contact" onClick={go('#contact')} className="sk btn btn-chroma">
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

const STACK_WASH = ['wash-lavender', 'wash-sky', 'wash-peach', 'wash-mint'];

export function Stack() {
  return (
    <section id="stack" data-scene="stack" className="relative flex flex-col pt-16 lg:min-h-[100svh] lg:justify-center lg:py-28">
      <Window />
      <div className={container}>
        <div className={`${paper} pb-10 lg:w-[48%] lg:pb-0`}>
          <h2 className="t-h1" data-reveal>
            Depth across the stack, not just the surface.
          </h2>
          <p className="t-body mt-4 text-[var(--steel)]" data-reveal>
            Four disciplines, one team: frontend craft, cloud systems, AI integration, and the tools that keep every release
            shipping smoothly.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {STACK.map((s, i) => (
              <div key={s.title} className={`sk card ${STACK_WASH[i]} p-6`} data-reveal>
                <h3 className="text-[18px] font-bold leading-snug tracking-[-0.01em]">{s.title}</h3>
                <p className="t-cap mt-2 text-[var(--steel)]">{s.description}</p>
                <p className="t-cap mt-4 font-semibold">{s.tools.join(' · ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const RULE_LOOK = [
  [Ruler, 'wash-lavender', '-1.4deg'],
  [Bolt, 'wash-sky', '1deg'],
  [PriceTag, 'wash-peach', '-0.8deg'],
  [Smile, 'wash-mint', '1.5deg'],
];

// Full width: the plot steps aside (scene "off") and the page becomes the mood board.
export function Rules() {
  return (
    <section id="rules" data-scene="off" className="relative z-[2] pb-28 pt-20 lg:pb-40 lg:pt-28">
      <div className={container}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="t-h1 max-w-[26rem]" data-reveal>
            Before the pixels, the ground rules.
          </h2>
          <p className="t-body max-w-[28rem] text-[var(--steel)]" data-reveal>
            Four commitments run underneath everything we build. No exceptions, no fine print, regardless of project size.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {RULES.map(([t, d], i) => {
            const [Icon, wash, tilt] = RULE_LOOK[i];
            return (
              <div key={t} className={`pinned sk card ${wash} p-7 ${i % 2 ? 'lg:mt-10' : ''}`} style={{ '--tilt': tilt }} data-reveal>
                <Icon className="h-9 w-9" />
                <h3 className="mt-5 text-[19px] font-bold leading-snug tracking-[-0.015em]">{t}</h3>
                <p className="t-sm mt-3 text-[var(--steel)]">{d}</p>
              </div>
            );
          })}
        </div>
        <div className="mx-auto mt-24 max-w-[44rem] text-center lg:mt-32">
          <p className="t-h1" data-reveal>
            Great software is not just functional. It’s intuitive, refined, and{' '}
            <span className="scribble">
              built to last.
              <Squiggle className="-bottom-[0.22em] h-[0.28em]" color="var(--green)" />
            </span>
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4" data-reveal>
            <a href="#contact" onClick={go('#contact')} className="sk btn btn-primary">
              Start a project
            </a>
            <a href="#process" onClick={go('#process')} className="sk btn btn-secondary">
              How we work
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
