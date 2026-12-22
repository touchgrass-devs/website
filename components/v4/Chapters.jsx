'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Btn } from './Chrome';
import { Slot, hover } from './Sections';
import { FAQS, RULES, STACK, STEPS } from './content';

export function Manifesto({ hot, setHot }) {
  return (
    <section id="manifesto" className="manifesto">
      <h2 className="h1 ruled">We’re four developers who build like it matters, then log off.</h2>
      <Slot id="manifesto" hot={hot} setHot={setHot} label="A lawn with a deck chair under a parasol, and a red telephone on a side table." className="manifesto-fig" />
      <p className={`body mark note-a ${hot === 'phone' ? 'is-hot' : ''}`} {...hover('phone', setHot)}>
        You talk directly to the people writing your code. No account managers, no hand-offs, no game of telephone between
        your idea and what goes live.
      </p>
      <p className={`body mark note-b ${hot === 'chair' ? 'is-hot' : ''}`} {...hover('chair', setHot)}>
        Logging off is part of the process. Rested people catch the bugs that tired people ship, and fresh eyes are how
        good work becomes great work.
      </p>
    </section>
  );
}

const STEP_ALT = [
  'A surveying instrument on a tripod, measuring a plot marked with four flags.',
  'A drawing board with a T-square, and a pencil drawing a web page.',
  'A tower crane lowering the last block into a web page.',
  'A rocket on its launch pad beside a gantry.',
];

// A fold-out sheet: on wide screens it slides past sideways while the page is held.
export function Process({ hot, setHot }) {
  const fold = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const track = fold.current.querySelector('.fold-track');
      const far = () => track.scrollWidth - fold.current.clientWidth;
      gsap.to(track, {
        x: () => -far(),
        ease: 'none',
        scrollTrigger: {
          trigger: fold.current,
          start: 'top 79px',
          end: () => `+=${far()}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (s) => fold.current.style.setProperty('--p', s.progress),
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="process">
      <div className="fold" ref={fold}>
        <div className="fold-track">
          <h2 className="h1 ruled fold-title">From first call to launch, and after.</h2>
          <ol className="fold-steps">
            {STEPS.map(([title, body], i) => {
              const part = `s${i + 1}`;
              return (
                <li key={title} className={`step ${hot === part ? 'is-hot' : ''}`} {...hover(part, setHot)}>
                  <Slot id={part} axis="x" label={STEP_ALT[i]} className="step-fig" />
                  <div className="step-text">
                    <h3 className="h2 ruled">{title}</h3>
                    <p className="body mt-3">{body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="fold-rule" aria-hidden="true">
          {STEPS.map(([title], i) => (
            <span key={title} className={hot === `s${i + 1}` ? 'is-hot' : ''}>{title}</span>
          ))}
          <i />
        </div>
      </div>
    </section>
  );
}

const BINDING = ['copper', 'wood', 'brick', 'stone', 'night', 'brick', 'wood', 'copper'];

function Shelf({ s, n }) {
  return (
    <li className="shelf">
      <div className="shelf-text">
        <h3>{s.title}</h3>
        <p>{s.description}</p>
      </div>
      <ul className="books" aria-label={s.title}>
        {s.tools.map((t, i) => {
          const k = i * 3 + n;
          return (
            <li key={t} className="book" data-cloth={BINDING[(i + n * 3) % 8]} style={{ '--h': `${9.4 + ((k * 7) % 5) * 0.62}rem`, '--w': `${2.5 + ((k * 3) % 4) * 0.28}rem` }}>
              <span>{t}</span>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

export function Stack() {
  const root = useRef(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The books come in leaning on each other, then stand up straight.
      gsap.utils.toArray('.books').forEach((el) => {
        gsap.from(el.children, { rotation: 13, x: 16, transformOrigin: '100% 100%', duration: 1.1, ease: 'expo.out', stagger: 0.05, clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section id="stack" className="stack" ref={root}>
      <div className="stack-head">
        <h2 className="h1 ruled">Depth across the stack, not just the surface.</h2>
        <p className="body mt-6">
          Four disciplines, one team: frontend craft, cloud systems, AI integration, and the tools that keep every release
          shipping smoothly.
        </p>
      </div>
      <ul className="case sheet">
        {STACK.map((s, n) => <Shelf key={s.title} s={s} n={n} />)}
      </ul>
    </section>
  );
}

const RULE_ALT = [
  'A caliper closing on a red ball.',
  'A stopwatch on a stand.',
  'A balance with one block weighed against a stack of coins.',
  'A spirit level resting on two blocks.',
];

export function Rules({ hot, setHot }) {
  return (
    <section id="rules" className="rules">
      <div className="rules-head">
        <h2 className="h1 ruled">Before the pixels, the ground rules.</h2>
        <p className="body">
          Four commitments run underneath everything we build. No exceptions, no fine print, regardless of project size.
        </p>
      </div>
      <ul className="quarter sheet">
        {RULES.map(([title, body], i) => {
          const part = `g${i + 1}`;
          return (
            <li key={title} className={`rule ${hot === part ? 'is-hot' : ''}`} {...hover(part, setHot)}>
              <Slot id={part} label={RULE_ALT[i]} className="rule-fig" />
              <div className="rule-text">
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="closing">
        <p className="display ruled">Great software is not just functional. It’s intuitive, refined, and built to last.</p>
        <div className="mt-10 flex flex-wrap gap-x-9 gap-y-6">
          <Btn href="#contact">Start a project</Btn>
          <Btn href="#process" kind="line">How we work</Btn>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="faq">
      <h2 className="h1 ruled">Questions, answered straight.</h2>
      <ul>
        {FAQS.map(([q, a], i) => (
          <li key={q} className="qa" data-open={open === i || undefined}>
            <h3>
              <button type="button" id={`q${i}`} aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{q}</span>
                <svg viewBox="-16 -16 32 32" aria-hidden="true">
                  <circle r="9" />
                  <path d="M-15 0H15" />
                  <path className="upright" d="M0 -15V15" />
                </svg>
              </button>
            </h3>
            <div id={`a${i}`} role="region" aria-labelledby={`q${i}`} className="cutaway">
              <div>
                <p className="body">{a}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
