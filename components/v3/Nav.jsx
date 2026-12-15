'use client';

import { useEffect, useState } from 'react';
import { List, X } from '@phosphor-icons/react';

const LINKS = [
  { name: 'Services', href: '#services' },
  { name: 'Process', href: '#process' },
  { name: 'Stack', href: '#stack' },
  { name: 'Ground rules', href: '#rules' },
];

export function scrollToHash(href) {
  const el = document.querySelector(href);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -72 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

// The isometric block, drawn the same way as the 3D plot: flat faces, ink edges.
export function BlockMark({ className = '', fill = 'var(--mint)' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" fill={fill} />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5M12 3l8 4.5v9L12 21l-8-4.5v-9z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    scrollToHash(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 bg-white transition-[border-color] duration-300 ${
        scrolled || open ? 'border-b border-[var(--fog)]' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-6 lg:px-8" aria-label="Main">
        <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.02em]">
          <BlockMark className="h-6 w-6" />
          Touchgrass.DEVS
        </a>
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => go(e, l.href)} className="rounded-lg px-3 py-2 text-[16px] transition-colors hover:bg-[var(--plaster)]">
                {l.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            <a href="#contact" onClick={(e) => go(e, '#contact')} className="btn btn-primary whitespace-nowrap !py-2.5">
              Start a project
            </a>
          </span>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-lg transition-colors hover:bg-[var(--plaster)] lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <List size={22} />}
          </button>
        </div>
      </nav>
      {open && (
        <ul className="border-t border-[var(--fog)] px-6 pb-6 pt-2 lg:hidden">
          {[...LINKS, { name: 'Start a project', href: '#contact' }].map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => go(e, l.href)} className="block border-b border-[var(--fog)] py-4 text-[18px]">
                {l.name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
