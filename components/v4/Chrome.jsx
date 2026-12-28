'use client';

import { useEffect, useRef, useState } from 'react';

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

// The page's own scrollbar: a third ruler on the right edge, graduated by section, with a block that slides along it.
// The browser still does the scrolling, so the wheel, touch and keys work as usual.
const STOPS = [...LINKS, ['Contact', '#contact']];

export function Scrollbar() {
  const bar = useRef(null);

  useEffect(() => {
    const el = bar.current;
    const [block, name] = [el.querySelector('.bar-block'), el.querySelector('.bar-name')];
    const ticks = [...el.querySelectorAll('.bar-tick')];
    let max = 1; // how far the page scrolls
    let run = 1; // how far the block slides
    let stops = [];
    let idle;

    const place = () => {
      const y = window.scrollY;
      block.style.transform = `translateY(${Math.min(1, Math.max(0, y / max)) * run}px)`;
      const n = stops.findLastIndex((t) => y >= t - 2);
      name.textContent = n < 0 ? '' : STOPS[n][0];
    };
    const scroll = () => {
      place();
      el.dataset.moving = '';
      clearTimeout(idle);
      idle = setTimeout(() => delete el.dataset.moving, 900);
    };
    const measure = () => {
      const [view, page, track] = [window.innerHeight, document.documentElement.scrollHeight, el.clientHeight];
      max = Math.max(1, page - view);
      const size = Math.max(44, (track * view) / page);
      run = track - size;
      block.style.height = `${size}px`;
      stops = STOPS.map(([, id]) => Math.min(max, document.querySelector(id).getBoundingClientRect().top + window.scrollY - 64));
      ticks.forEach((t, i) => { t.style.top = `${(stops[i] / max) * run + size / 2}px`; });
      place();
    };

    const to = (y, immediate) => {
      if (window.__lenis) window.__lenis.scrollTo(y, { immediate, force: true });
      else window.scrollTo(0, y);
    };
    let grip = null; // where on the block it is held
    const at = (e) => e.clientY - el.getBoundingClientRect().top;
    const down = (e) => {
      if (e.button) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const box = block.getBoundingClientRect();
      const onBlock = e.clientY >= box.top && e.clientY <= box.bottom;
      grip = onBlock ? e.clientY - box.top : box.height / 2;
      el.dataset.held = '';
      if (!onBlock) to(((at(e) - grip) / run) * max, false);
    };
    const move = (e) => { if (grip !== null) to(((at(e) - grip) / run) * max, true); };
    const up = () => { grip = null; delete el.dataset.held; };

    measure();
    const size = new ResizeObserver(measure);
    size.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, { passive: true });
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', up);
    return () => {
      size.disconnect();
      clearTimeout(idle);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('lostpointercapture', up);
    };
  }, []);

  return (
    <div className="bar" ref={bar} aria-hidden="true">
      {STOPS.map(([, id]) => <i key={id} className="bar-tick" />)}
      <div className="bar-block"><span className="bar-name" /></div>
    </div>
  );
}

// Edge rulers follow the cursor and the scroll.
export function Chrome() {
  const x = useRef(null);
  const y = useRef(null);
  const left = useRef(null);

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      x.current.style.transform = `translateX(${e.clientX}px)`;
      x.current.dataset.n = Math.round(e.clientX);
      y.current.style.transform = `translateY(${e.clientY}px)`;
      y.current.dataset.n = Math.round(e.clientY + window.scrollY);
    };
    const scroll = () => { left.current.style.backgroundPositionY = `${-window.scrollY}px`; };
    scroll();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  return (
    <div aria-hidden="true">
      <div className="grain" />
      <div className="ruler ruler-x"><i ref={x} /></div>
      <div className="ruler ruler-y" ref={left}><i ref={y} /></div>
    </div>
  );
}
