'use client';

import { memo, useEffect, useRef, useState } from 'react';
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
          end: () => `+=${far() * 1.35}`,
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

// What stands beside the books: a set square, a plant, an hourglass, a stamp.
const ORNAMENTS = [
  'M6 74V8L52 74ZM17 63V37L35 63ZM2 74H58',
  'M14 48H46L42 74H18ZM11 48V42H49V48M30 42C30 30 27 20 18 12M30 42C30 26 33 14 44 8M30 42C29 34 24 28 12 27M30 42C31 34 37 28 49 28M2 74H58',
  'M10 74H50M12 8H48M10 4H50V8H10ZM10 70H50V74H10ZM17 8C17 26 28 32 28 39C28 46 17 52 17 70M43 8C43 26 32 32 32 39C32 46 43 52 43 70M22 66H38M25 61H35',
  'M12 74H48V64H12ZM17 64V56H43V64M25 56C25 44 21 38 21 28C21 18 39 18 39 28C39 38 35 44 35 56M8 74H52M17 60H43',
];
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
            <li key={t} className="book" data-cloth={BINDING[(i + n * 3) % 8]} style={{ '--h': `${9.4 + ((k * 7) % 5) * 0.62}rem`, '--i': i, '--w': `${2.5 + ((k * 3) % 4) * 0.28}rem` }}>
              <span className="volume"><span>{t}</span></span>
            </li>
          );
        })}
        <li className="ornament" aria-hidden="true">
          <svg viewBox="0 0 60 76"><path d={ORNAMENTS[n]} /></svg>
        </li>
      </ul>
    </li>
  );
}

export const Stack = memo(function Stack() {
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
});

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

// Each question has its own object on the turntable, in this order (see turntable.js).
const FAQ_ALT = 'A turntable with six small objects: coins, an hourglass, a key, two joined blocks, an oil can, and a page with a pencil.';

export const Faq = memo(function Faq({ drive }) {
  const [open, setOpen] = useState(0);
  const at = useRef(0);
  const n = FAQS.length;
  // Turn the table to a question, the short way round.
  const show = (i) => {
    if (i < 0) return;
    const gap = ((((i - at.current) % n) + n + n / 2) % n) - n / 2;
    if (!gap) return;
    at.current += gap;
    drive('faq', at.current, 1.5);
  };
  const toggle = (i) => {
    setOpen(open === i ? -1 : i);
    show(i);
  };
  return (
    <section id="faq" className="faq">
      <div className="faq-side">
        <h2 className="h1 ruled">Questions, answered straight.</h2>
        <Slot id="faq" label={FAQ_ALT} className="faq-fig" />
      </div>
      <ul onPointerLeave={() => show(open)}>
        {FAQS.map(([q, a], i) => (
          <li key={q} className="qa" data-open={open === i || undefined}>
            <h3>
              <button
                type="button"
                id={`q${i}`}
                aria-expanded={open === i}
                aria-controls={`a${i}`}
                onClick={() => toggle(i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && show(i)}
              >
                <span>{q}</span>
                <svg viewBox="-16 -16 32 32" aria-hidden="true">
                  <circle r="9" />
                  <path d="M-15 0H15" />
                  <path className="upright" d="M0 -15V15" />
                </svg>
              </button>
            </h3>
            <div id={`a${i}`} role="region" aria-labelledby={`q${i}`} className="answer">
              <div>
                <p>
                  {a.split(' ').map((w, k) => <span key={k} style={{ '--i': k }}>{w} </span>)}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
});
