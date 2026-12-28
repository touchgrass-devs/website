'use client';

import { memo, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { LINKS, go } from './Chrome';

export const Footer = memo(function Footer() {
  const scene = useRef(null);
  useEffect(() => {
    // Planted when the visitor is about a screen away.
    let meadow;
    let gone = false;
    const io = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const { createMeadow } = await import('./meadow');
      if (!gone) meadow = createMeadow(scene.current);
    }, { rootMargin: '120% 0px' });
    io.observe(scene.current);
    return () => {
      gone = true;
      io.disconnect();
      meadow?.dispose();
    };
  }, []);
  // A letter hops when it is touched.
  const hop = (e) => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget.firstChild;
    if (gsap.isTweening(el)) return;
    gsap.timeline().to(el, { yPercent: -13, rotation: gsap.utils.random(-5, 5), duration: 0.35, ease: 'power2.out' }).to(el, { yPercent: 0, rotation: 0, duration: 0.95, ease: 'elastic.out(1, 0.45)' });
  };
  return (
    <footer className="foot">
      <div className="foot-row">
        <p className="h1 ruled">Touch grass. Then build something great.</p>
        <ul>
          {[...LINKS, ['Contact', '#contact']].map(([t, h]) => (
            <li key={h}><a className="navlink" href={h} onClick={go(h)}>{t}</a></li>
          ))}
          <li><a className="navlink" href="#top" onClick={go('#top')}>Back to top</a></li>
        </ul>
      </div>
      <div className="meadow" ref={scene} aria-hidden="true">
        <canvas />
        <canvas className="sway" />
        <canvas className="sway" />
        <div className="foot-name">
          {[...'touchgrass'].map((c, i) => <span key={i} onPointerEnter={hop}><b>{c}</b></span>)}
        </div>
        <canvas />
        <canvas />
      </div>
      <p className="foot-end">© {new Date().getFullYear()} touchgrass.devs</p>
    </footer>
  );
});
