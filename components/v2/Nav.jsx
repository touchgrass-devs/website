'use client';

import { useEffect, useState } from 'react';
import { List, X } from '@phosphor-icons/react';

const LINKS = [
  { name: 'Services', href: '#services' },
  { name: 'Process', href: '#process' },
  { name: 'Stack', href: '#expertise' },
  { name: 'Ground rules', href: '#philosophy' },
  { name: 'Contact', href: '#contact' },
];

export function scrollToHash(href) {
  const el = document.querySelector(href);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

export function LogoMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" />
      <rect x="13" y="17" width="8" height="2.6" fill="currentColor" />
    </svg>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    scrollToHash(href);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-6 md:px-12">
        <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center gap-2.5 text-bone">
          <LogoMark className="h-5 w-5 text-iris" />
          <span className="text-[15px] tracking-[-0.01em]">
            Touchgrass<span className="text-ash">.devs</span>
          </span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} className="t-label text-ash transition-colors duration-300 hover:text-bone">
              {l.name}
            </a>
          ))}
          <a
            href="#contact"
            onClick={(e) => go(e, '#contact')}
            tabIndex={pastHero ? 0 : -1}
            aria-hidden={!pastHero}
            className={`btn-iris transition-[opacity,transform] duration-500 ease-out-expo ${pastHero ? 'opacity-100' : 'pointer-events-none translate-y-1 opacity-0'}`}
          >
            Start a project
          </a>
        </nav>

        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center text-bone md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <List size={22} />}
        </button>
      </div>

      <div
        className={`fixed inset-0 top-20 bg-void px-6 pt-10 transition-opacity duration-500 md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <ul className="flex flex-col gap-6">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={(e) => go(e, l.href)} className="t-h3 text-bone">
                {l.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
