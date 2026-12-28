'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chrome, Nav, Scrollbar } from './Chrome';
import { Faq, Manifesto, Process, Rules, Stack } from './Chapters';
import { Contact } from './Contact';
import { Footer } from './Footer';
import { Hero, Services } from './Sections';

export default function Page() {
  const stage = useRef(null);
  const [hot, setHot] = useState(null);
  const early = useRef({}); // what was asked of the drawings before they had loaded
  const drive = useCallback((name, ...a) => {
    if (stage.current) stage.current.drive(name, ...a);
    else early.current[name] = a;
  }, []);

  useEffect(() => {
    // The words come first: the drawing code loads after the page can already be read.
    let gone = false;
    import('./stage')
      .then(({ createStage }) => {
        if (gone) return;
        stage.current = createStage();
        Object.entries(early.current).forEach(([name, a]) => stage.current.drive(name, ...a));
      })
      .catch(() => { document.body.dataset.flat = ''; }); // no WebGL: the page still reads without the drawings
    return () => {
      gone = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    if (!hot) return undefined;
    stage.current?.setHot(hot, true);
    return () => stage.current?.setHot(hot, false);
  }, [hot]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // Hero: construction lines are ruled first, then the letters are set between them.
      gsap.from('.guide i', { scaleX: 0, duration: 1.3, ease: 'expo.inOut', stagger: 0.07 });
      gsap.from('.guide b', { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.75, clearProps: 'transform' });
      gsap.from('[data-hero]', { opacity: 0, y: 12, duration: 1, ease: 'expo.out', stagger: 0.1, delay: 1.35, clearProps: 'transform,opacity' });
      // Plates: the frame is ruled edge by edge as the sheet arrives.
      gsap.utils.toArray('.sheet').forEach((el) => {
        gsap.fromTo(el, { '--rx': 0, '--ry': 0 }, { '--rx': 1, '--ry': 1, duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 82%', once: true } });
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <Chrome />
      <Nav />
      <main>
        <Hero hot={hot} setHot={setHot} />
        <Services hot={hot} setHot={setHot} />
        <Manifesto hot={hot} setHot={setHot} />
        <Process hot={hot} setHot={setHot} />
        <Stack />
        <Rules hot={hot} setHot={setHot} />
        <Faq drive={drive} />
        <Contact setHot={setHot} drive={drive} />
      </main>
      <Footer />
      <Scrollbar />
    </>
  );
}
