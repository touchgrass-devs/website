'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStage } from './stage';
import { Chrome, Nav } from './Chrome';
import { Faq, Manifesto, Process, Rules, Stack } from './Chapters';
import { Contact, Footer } from './Contact';
import { Hero, Services } from './Sections';

export default function Page() {
  const stage = useRef(null);
  const [hot, setHot] = useState(null);
  const drive = useCallback((...a) => stage.current?.drive(...a), []);

  useEffect(() => {
    let s;
    try {
      s = createStage();
    } catch {
      document.body.dataset.flat = ''; // no WebGL: the page still reads without the drawings
      return undefined;
    }
    stage.current = s;
    return () => s.dispose();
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
        <Faq />
        <Contact setHot={setHot} drive={drive} />
      </main>
      <Footer />
    </>
  );
}
