'use client';

import { Btn, go } from './Chrome';
import { SERVICES, STACK } from './content';
import { CALLOUTS } from './callouts';

const LETTERS = ['A', 'B', 'C', 'D'];

// Hovering, focusing or tapping an item wakes its part of the drawing.
export const hover = (part, setHot) => ({
  onPointerEnter: (e) => e.pointerType === 'mouse' && setHot(part),
  onPointerLeave: (e) => e.pointerType === 'mouse' && setHot(null),
  onFocus: () => setHot(part),
  onBlur: () => setHot(null),
  onClick: () => setHot(part),
});

// The space a drawing is printed in. Letters and dimensions are placed by the stage.
export function Slot({ id, night, axis, label, hot, setHot, dims = [], className = '' }) {
  return (
    <div data-slot={id} data-night={night ? '' : undefined} data-axis={axis} className={`slot ${className}`} role="img" aria-label={label}>
      <canvas aria-hidden="true" />
      <svg className="slot-ink" aria-hidden="true">
        {dims.map((d) => (
          <g key={d} data-dim="" opacity="0" className="dim">
            <path />
            <text textAnchor="middle" dy="0.34em">{d}</text>
          </g>
        ))}
        {(CALLOUTS[id] || []).map((c, i) => (
          <g key={c.part} data-letter="" opacity="0" className={`letter ${hot === c.part ? 'is-hot' : ''}`}>
            <line />
            <circle r="2.2" />
            <g {...(setHot ? hover(c.part, setHot) : {})}>
              <circle className="ring" r="14" />
              <circle className="sweep" r="14" pathLength="1" transform="rotate(-90)" />
              <text textAnchor="middle" dy="0.34em">{LETTERS[i]}</text>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Scale() {
  return (
    <svg viewBox="0 0 170 22" className="scale" aria-hidden="true">
      <path d="M1 8h160v6H1zM21 8v6M41 8v6M61 8v6M81 8v6M121 8v6" />
      <path d="M1 8h20v3H1zM21 11h20v3H21zM41 8h20v3H41zM61 11h20v3H61zM81 8h40v3H81zM121 11h40v3h-40z" className="fill" />
      <path d="M1 3v16M81 5v12M161 3v16" />
    </svg>
  );
}

export function Hero({ hot, setHot }) {
  return (
    <section id="top" className="hero">
      <div className="hero-copy">
        <h1 className="display">
          <span className="guide"><i /><b>Build like</b><i /></span>
          <span className="guide"><i /><b>it matters.</b><i /></span>
          <span className="guide"><i /><b>Then <span className="text-[var(--copper)]">touch grass.</span></b><i /></span>
        </h1>
        <p className="body mt-9" data-hero>
          Four developers, one team. We design and build websites, web apps and AI integrations, then keep them running.
          Clean engineering, modern design.
        </p>
        <div className="mt-9 flex flex-wrap gap-x-9 gap-y-6" data-hero>
          <Btn href="#contact">Start a project</Btn>
          <Btn href="#services" kind="line">See what we build</Btn>
        </div>
      </div>
      <figure className="hero-fig">
        <Slot id="hero" hot={hot} setHot={setHot} label="An engraved drawing of a typewriter standing in grass, typing out a web page." className="h-full" />
        <figcaption className="cap" data-hero>
          <Scale />
          <span>Four red keys, one for each of us. Type, and it types. Drag to turn it: <span data-angle className="num">30°</span></span>
        </figcaption>
      </figure>
    </section>
  );
}

const PLATES = [
  { id: 'web', lay: 'plate-front', cap: 'The page, taken apart', tools: [0], dims: ['100vw', '100svh'], alt: 'A web page separated into layers: header, button, landing block and cards, lettered A to D.' },
  { id: 'apps', lay: 'plate-left', cap: 'The control desk, opened', tools: [0, 1], alt: 'A control desk with dials, a small door, switches and open drawers, lettered A to D.' },
  { id: 'ai', lay: 'plate-right', cap: 'The engine, cut through the middle', tools: [2], night: true, alt: 'A globe cut in half, showing a core, a shelf of books, gears and pipes, lettered A to D.' },
  { id: 'support', lay: 'plate-left', cap: 'The machine, kept in service', tools: [3], alt: 'A desk computer with a fan, a new module, a scaffold and a dish, lettered A to D.' },
];

// One small line drawing per service: a page, a desk, a globe, a screen.
const GLYPHS = [
  'M3 7H37M3 33H37M6 4V36M34 4V36M6 14H34M11 20H20M11 25H17M24 19H30V28H24Z',
  'M3 20H37M6 17V36M34 17V36M6 28H34M20 20V36M9 20V6H31V20M14 16V12M20 16V9M26 16V11',
  'M20 5A15 15 0 1 1 19.99 5M5 20H35M20 5C11 12 11 28 20 35C29 28 29 12 20 5M8 12H32M8 28H32',
  'M3 7H37M3 28H37M6 4V31M34 4V31M14 28V35M26 28V35M9 35H31M10 18H15L18 12L22 23L25 18H30',
];

function Key({ id, items, hot, setHot }) {
  return (
    <ul className="key" data-hot={CALLOUTS[id].some((c) => c.part === hot) || undefined}>
      {items.map(([name, text], i) => {
        const { part } = CALLOUTS[id][i];
        return (
          <li key={name}>
            <button
              type="button"
              className={`key-item mark ${hot === part ? 'is-hot' : ''}`}
              {...hover(part, setHot)}
            >
              <svg viewBox="-16 -16 32 32" className="key-mark" aria-hidden="true">
                <circle className="ring" r="14" />
                <circle className="sweep" r="14" pathLength="1" transform="rotate(-90)" />
                <text textAnchor="middle" dy="0.34em">{LETTERS[i]}</text>
              </svg>
              <span>
                <span className="key-name">{name}</span>
                <span className="key-text">{text}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Services({ hot, setHot }) {
  return (
    <section id="services">
      <div className="services-head">
        <h2 className="h1 ruled">One team, every layer of the build.</h2>
        <ul className="index">
          {SERVICES.map((s, i) => (
            <li key={s.title}>
              <a href={`#${PLATES[i].id}`} onClick={go(`#${PLATES[i].id}`)} className="mark">
                <svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d={GLYPHS[i]} /></svg>
                <span>{s.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      {SERVICES.map((s, i) => {
        const p = PLATES[i];
        return (
          <article key={p.id} id={p.id} className={`plate ${p.lay} ${p.night ? 'night' : ''}`}>
            <div className="sheet">
              <div className="plate-text">
                <h3 className="h2 ruled">{s.title}</h3>
                <p className="body mt-5">{s.description}</p>
              </div>
              <figure className="plate-fig">
                <Slot id={p.id} night={p.night} label={p.alt} hot={hot} setHot={setHot} dims={p.dims} className="h-full" />
                <figcaption className="cap">{p.cap}</figcaption>
              </figure>
              <div className="plate-key">
                <Key id={p.id} items={s.items} hot={hot} setHot={setHot} />
                <ul className="tools" aria-label="Built with">
                  <li aria-hidden="true">Built with</li>
                  {p.tools.flatMap((t) => STACK[t].tools).map((t) => <li key={t} className="tool">{t}</li>)}
                </ul>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
