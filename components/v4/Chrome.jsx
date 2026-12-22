'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export function scrollToHash(href) {
  const el = document.querySelector(href);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: href === '#top' ? 0 : -64 });
  else el.scrollIntoView();
}
export const go = (href, after) => (e) => {
  e.preventDefault();
  after?.();
  scrollToHash(href);
};

export const LINKS = [
  ['Services', '#services'],
  ['Process', '#process'],
  ['Stack', '#stack'],
  ['Ground rules', '#rules'],
];

// A screen on a ground line, with two blades of grass.
export function Mark(props) {
  return (
    <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" {...props}>
      <path d="M2.5 11h23M2.5 23h23M5.5 8.5v17M22.5 8.5v17" />
      <path d="M9.5 14.5l3 2.500-3 2.500" />
      <path className="blades" d="M14 11c0-3.500-1-5.500-3-7M14 11c0-3 1.200-4.800 3.200-5.800" />
    </svg>
  );
}

// A rectangle whose lines run past its corners. On hover they run further and the button is measured.
export function Btn({ href, kind = 'solid', children, onClick }) {
  const [w, setW] = useState(0);
  return (
    <a
      href={href}
      onClick={go(href, onClick)}
      className={`btn btn-${kind}`}
      onPointerEnter={(e) => setW(Math.round(e.currentTarget.offsetWidth))}
      onFocus={(e) => setW(Math.round(e.currentTarget.offsetWidth))}
    >
      <span className="btn-fill" aria-hidden="true" />
      <span className="relative">{children}</span>
      <span className="btn-dim" aria-hidden="true">
        <span>{w}</span>
      </span>
    </a>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState('');

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) setNow(`#${e.target.id}`);
        else setNow((n) => (n === `#${e.target.id}` ? '' : n));
      }),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    LINKS.forEach(([, h]) => { const el = document.querySelector(h); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  return (
    <header className="nav">
      <nav className="flex h-16 items-center justify-between px-5 lg:px-10" aria-label="Main">
        <a href="#top" onClick={go('#top', () => setOpen(false))} className="brand flex items-center gap-2.5 text-[1.0625rem] font-bold">
          <Mark className="h-7 w-7" />
          Touchgrass.DEVS
        </a>
        <ul className="hidden items-center gap-9 lg:flex">
          {LINKS.map(([t, h]) => (
            <li key={h}>
              <a href={h} onClick={go(h)} className="navlink" aria-current={now === h ? 'true' : undefined}>
                {t}
              </a>
            </li>
          ))}
        </ul>
        <span className="hidden lg:block">
          <Btn href="#contact" kind="line">Start a project</Btn>
        </span>
        <button type="button" className="burger lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          <i />
          <i />
        </button>
      </nav>
      <ul id="menu" className="menu lg:hidden" data-open={open || undefined}>
        {[...LINKS, ['Start a project', '#contact']].map(([t, h]) => (
          <li key={h}>
            <a href={h} onClick={go(h, () => setOpen(false))}>{t}</a>
          </li>
        ))}
      </ul>
    </header>
  );
}

// Edge rulers follow the cursor and the scroll; a press on the paper is struck with a compass.
export function Chrome() {
  const x = useRef(null);
  const y = useRef(null);
  const left = useRef(null);
  const compass = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      x.current.style.transform = `translateX(${e.clientX}px)`;
      x.current.dataset.n = Math.round(e.clientX);
      y.current.style.transform = `translateY(${e.clientY}px)`;
      y.current.dataset.n = Math.round(e.clientY + window.scrollY);
    };
    const scroll = () => { left.current.style.backgroundPositionY = `${-window.scrollY}px`; };
    let tl;
    const press = (e) => {
      if (reduce || e.target.closest('a, button, input, textarea, [data-slot]')) return;
      const g = compass.current;
      const [ring, arm] = g.children;
      tl?.kill();
      gsap.set(g, { x: e.clientX, y: e.clientY, opacity: 1 });
      tl = gsap
        .timeline()
        .fromTo(ring, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, 0)
        .fromTo(arm, { rotation: 0, svgOrigin: '0 0' }, { rotation: 360, svgOrigin: '0 0', duration: 0.7, ease: 'power2.inOut' }, 0)
        .to(g, { opacity: 0, duration: 0.6, ease: 'power1.in' }, 0.8);
    };
    scroll();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointerdown', press);
    return () => {
      tl?.kill();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointerdown', press);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div className="grain" />
      <div className="ruler ruler-x"><i ref={x} /></div>
      <div className="ruler ruler-y" ref={left}><i ref={y} /></div>
      <svg className="compass">
        <g ref={compass} opacity="0">
          <circle r="30" pathLength="1" strokeDasharray="1" />
          <path d="M0 0H30M27 -3L33 3" />
          <path d="M-4 0H4M0 -4V4" />
        </g>
      </svg>
    </div>
  );
}
